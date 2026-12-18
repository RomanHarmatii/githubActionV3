#!/usr/bin/env bash
set -euo pipefail

project_args=()
case "${TEST_PROJECT:?TEST_PROJECT is required}" in
  both) ;;
  prod|staging)
    project_args=(npm run pw:test:seo -- "--project=$TEST_PROJECT")
    ;;
  *)
    echo "::error::Invalid project selection: $TEST_PROJECT"
    exit 1
    ;;
esac

docker run --rm \
  --env PROD_BASE_URL \
  --env PROD_TEST_USERNAME \
  --env PROD_PASSWORD \
  --env STAGING_BASE_URL \
  --env STAGING_TEST_USERNAME \
  --env STAGING_PASSWORD \
  -v "$GITHUB_WORKSPACE/test-results:/work/test-results" \
  -v "$GITHUB_WORKSPACE/allure-results:/work/allure-results" \
  lesson-23 \
  "${project_args[@]}"
