#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# dispatch-service-deploy.sh
#
# Description: Dispatches the central service deploy workflow in the infra repository and waits for its run.
#
# Usage: scripts/ci/service-deploy/dispatch-service-deploy.sh
#
# Environment:
#   GH_TOKEN         Token with Actions read/write on the infra repository (required).
#   ENVIRONMENT      Target environment: preproduction or production (required).
#   SERVICE          Service to deploy: api, web-admin or web-game (required).
#   TAG              Image tag to deploy (required).
#   CORRELATION_ID   Correlation ID used to find the dispatched run (required).
#
# Outputs:
#   broker_run_id    Database ID of the dispatched broker run.
#   broker_run_url   URL of the dispatched broker run.
#
# Exit codes: 1 when a variable is missing, the run is not found or the run fails.
# -----------------------------------------------------------------------------

set -euo pipefail

readonly MAX_ATTEMPTS=36
readonly RETRY_DELAY_SECONDS=5
readonly INFRA_REPOSITORY="antoinezanardi/goat-it-infra"
readonly INFRA_WORKFLOW="deploy-service.yml"

if [[ -z "${GH_TOKEN:-}" ]]; then
  echo "::error::GH_TOKEN is empty. Mint a goat-it-shepherd token with Actions read and write access to antoinezanardi/goat-it-infra." >&2
  exit 1
fi

for variable in ENVIRONMENT SERVICE TAG CORRELATION_ID; do
  if [[ -z "${!variable:-}" ]]; then
    echo "::error::${variable} is required to dispatch the infra service deploy." >&2
    exit 1
  fi
done

gh workflow run "${INFRA_WORKFLOW}" \
  --repo "${INFRA_REPOSITORY}" \
  --ref main \
  -f environment="${ENVIRONMENT}" \
  -f service="${SERVICE}" \
  -f tag="${TAG}" \
  -f correlation_id="${CORRELATION_ID}"

run_id=""
for (( attempt = 1; attempt <= MAX_ATTEMPTS; attempt++ )); do
  if ! run_id="$(gh run list \
    --repo "${INFRA_REPOSITORY}" \
    --workflow "${INFRA_WORKFLOW}" \
    --event workflow_dispatch \
    --limit 30 \
    --json databaseId,displayTitle \
    --jq ".[] | select(.displayTitle | contains(\"${CORRELATION_ID}\")) | .databaseId")"; then
    run_id=""
    echo "::warning::Could not list the infra broker runs (attempt ${attempt}/${MAX_ATTEMPTS})."
  fi

  if [[ -n "${run_id}" ]]; then
    break
  fi

  if (( attempt < MAX_ATTEMPTS )); then
    echo "Waiting for the infra broker run to appear (attempt ${attempt}/${MAX_ATTEMPTS})..."
    sleep "${RETRY_DELAY_SECONDS}"
  fi
done

if [[ -z "${run_id}" ]]; then
  echo "::error::Could not find the infra broker run for correlation ID ${CORRELATION_ID} after ${MAX_ATTEMPTS} attempts. The dispatch was accepted; inspect the broker run before retrying or rolling back." >&2
  exit 1
fi

if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
  {
    echo "broker_run_id=${run_id}"
    echo "broker_run_url=${GITHUB_SERVER_URL:-https://github.com}/${INFRA_REPOSITORY}/actions/runs/${run_id}"
  } >> "${GITHUB_OUTPUT}"
fi

gh run watch "${run_id}" --repo "${INFRA_REPOSITORY}" --exit-status --interval "${RETRY_DELAY_SECONDS}"
