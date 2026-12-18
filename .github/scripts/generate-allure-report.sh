#!/usr/bin/env bash
set -euo pipefail

if [ -z "$(find allure-results -maxdepth 1 -name '*-result.json' -print -quit)" ]; then
  echo "No Allure results were generated."
  exit 1
fi

docker run --rm \
  -v "$GITHUB_WORKSPACE/allure-history.jsonl:/work/allure-history.jsonl" \
  -v "$GITHUB_WORKSPACE/allure-history-data:/work/allure-history-data" \
  -v "$GITHUB_WORKSPACE:/github-workspace" \
  lesson-23 \
  sh -c '
    set -eu
    report_dir=/github-workspace/allure-report

    npx allure generate /github-workspace/allure-results \
      --history-base-url "$1" \
      --clean \
      --output "$report_dir"

    mkdir -p "$report_dir/data/test-results" "$report_dir/data/attachments"
    cp -an /work/allure-history-data/test-results/. "$report_dir/data/test-results/"
    cp -an /work/allure-history-data/attachments/. "$report_dir/data/attachments/"
    tar -czf "$report_dir/allure-history-data.tar.gz" \
      -C "$report_dir/data" test-results attachments
    cp /work/allure-history.jsonl "$report_dir/allure-history.jsonl"
  ' sh "${PAGES_BASE_URL%/}/"
