#!/usr/bin/env bash
set -euo pipefail

history_file="allure-history.jsonl"
history_data_dir="allure-history-data"
history_results_dir="$history_data_dir/test-results"
history_attachments_dir="$history_data_dir/attachments"
temporary_dir="$(mktemp -d "$RUNNER_TEMP/allure-history.XXXXXX")"

mkdir -p "$history_results_dir" "$history_attachments_dir"

restore_published_history() {
  local url="${PAGES_BASE_URL%/}/allure-history.jsonl"
  local curl_exit=0
  local http_status

  http_status="$(curl --silent --location --output "$history_file" --write-out '%{http_code}' "$url")" || curl_exit=$?
  if [ "$http_status" = "404" ]; then
    : > "$history_file"
    echo "No prior Allure history found; starting a new history."
  elif [ "$curl_exit" -ne 0 ]; then
    echo "::error::Failed to restore Allure history (curl exit $curl_exit, HTTP $http_status)."
    exit "$curl_exit"
  elif [ "$http_status" != "200" ]; then
    echo "::error::Unexpected response while restoring Allure history (HTTP $http_status)."
    exit 1
  else
    echo "Restored prior Allure history."
  fi
}

restore_published_history_data() {
  local url="${PAGES_BASE_URL%/}/allure-history-data.tar.gz"
  local archive="$temporary_dir/allure-history-data.tar.gz"
  local curl_exit=0
  local http_status

  http_status="$(curl --silent --location --output "$archive" --write-out '%{http_code}' "$url")" || curl_exit=$?
  if [ "$http_status" = "404" ]; then
    echo "No prior Allure test details found; starting a new history archive."
  elif [ "$curl_exit" -ne 0 ]; then
    echo "::error::Failed to restore Allure test details (curl exit $curl_exit, HTTP $http_status)."
    exit "$curl_exit"
  elif [ "$http_status" != "200" ]; then
    echo "::error::Unexpected response while restoring Allure test details (HTTP $http_status)."
    exit 1
  else
    if tar -tzf "$archive" | grep -Eq '(^/|(^|/)\.\.(/|$))'; then
      echo "::error::Allure history archive contains an unsafe path."
      exit 1
    fi
    tar -xzf "$archive" --no-same-owner -C "$history_data_dir"
    echo "Restored prior Allure test details."
  fi
}

history_results_file="$temporary_dir/history-result-ids.txt"
write_history_result_ids() {
  jq -r '.testResults[]?.id // empty' "$history_file" | sort -u > "$history_results_file"
}

all_history_results_are_available() {
  while IFS= read -r result_id; do
    [ -n "$result_id" ] || continue
    case "$result_id" in
      *[!A-Fa-f0-9]*)
        echo "::error::Invalid test result ID in Allure history."
        exit 1
        ;;
    esac
    if [ ! -f "$history_results_dir/$result_id.json" ]; then
      return 1
    fi
  done < "$history_results_file"
  return 0
}

get_recent_workflow_run_ids() {
  local runs_file="$temporary_dir/workflow-runs.json"

  # Older reports preserved history IDs but not the result files they link to.
  curl --fail --silent --show-error \
    --header "Authorization: Bearer $ACTIONS_TOKEN" \
    --header "Accept: application/vnd.github+json" \
    "$GITHUB_API_URL/repos/$GITHUB_REPOSITORY/actions/runs?per_page=100&status=completed" \
    --output "$runs_file"

  # Include both paths so this run can migrate artifacts created before the rename.
  jq -r --arg current "$GITHUB_RUN_ID" '
    [
      .workflow_runs[]
      | select(
          (.id | tostring) != $current
          and .head_branch == "main"
          and (
            .path == ".github/workflows/first.yaml"
            or .path == ".github/workflows/playwright-allure-report.yml"
          )
        )
    ][0:20][].id
  ' "$runs_file"
}

restore_run_artifact() {
  local run_id="$1"
  local artifacts_file="$temporary_dir/artifacts-$run_id.json"
  local artifact_url
  local artifact_zip="$temporary_dir/pages-$run_id.zip"
  local report_tar="$temporary_dir/pages-$run_id.tar"
  local report_dir="$temporary_dir/pages-$run_id"

  curl --fail --silent --show-error \
    --header "Authorization: Bearer $ACTIONS_TOKEN" \
    --header "Accept: application/vnd.github+json" \
    "$GITHUB_API_URL/repos/$GITHUB_REPOSITORY/actions/runs/$run_id/artifacts?per_page=100" \
    --output "$artifacts_file"

  artifact_url="$(jq -r '[.artifacts[] | select(.name == "github-pages" and .expired == false)][0].archive_download_url // empty' "$artifacts_file")"
  if [ -z "$artifact_url" ]; then
    return 0
  fi

  curl --fail --silent --show-error --location \
    --header "Authorization: Bearer $ACTIONS_TOKEN" \
    "$artifact_url" \
    --output "$artifact_zip"
  unzip -p "$artifact_zip" artifact.tar > "$report_tar"

  if tar -tf "$report_tar" | grep -Eq '(^/|(^|/)\.\.(/|$))'; then
    echo "::error::Pages artifact from run $run_id contains an unsafe path."
    exit 1
  fi

  mkdir -p "$report_dir"
  tar -xf "$report_tar" --no-same-owner -C "$report_dir" ./data/test-results ./data/attachments
  for data_type in test-results attachments; do
    local source_dir="$report_dir/data/$data_type"
    if [ -d "$source_dir" ]; then
      cp -an "$source_dir/." "$history_data_dir/$data_type/"
    fi
  done
}

restore_legacy_history_details() {
  local run_id
  local recent_run_ids
  local -a previous_run_ids=()

  echo "Recovering historical details from recent Pages artifacts."
  recent_run_ids="$(get_recent_workflow_run_ids)"
  while IFS= read -r run_id; do
    [ -n "$run_id" ] && previous_run_ids+=("$run_id")
  done <<< "$recent_run_ids"

  for run_id in "${previous_run_ids[@]}"; do
    restore_run_artifact "$run_id"
    if all_history_results_are_available; then
      echo "Recovered historical test details."
      return
    fi
  done

  if ! all_history_results_are_available; then
    echo "::warning::Some historical test details are no longer available in retained Pages artifacts."
  fi
}

if [ -z "${PAGES_BASE_URL:-}" ]; then
  echo "::error::GitHub Pages base URL is unavailable."
  exit 1
fi

restore_published_history
restore_published_history_data
write_history_result_ids

if ! all_history_results_are_available; then
  : "${ACTIONS_TOKEN:?GitHub token is required to recover legacy history details}"
  restore_legacy_history_details
fi
