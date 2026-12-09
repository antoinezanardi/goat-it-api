#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# report-deployment.sh
#
# Description: Records a GitHub Deployment, its statuses, the release pull request comment and the production incident of an API deploy.
#
# Usage: scripts/ci/service-deploy/report-deployment.sh
#
# Environment:
#   GH_TOKEN                  goat-it-shepherd installation token scoped to this repository (required).
#   PHASE                     Report phase: start or finish (required).
#   DEPLOYMENT_ENVIRONMENT    Target environment: preproduction or production (required).
#   DEPLOYMENT_REF            Git ref recorded on the deployment (required).
#   SERVICE                   Deployed service name (required).
#   TAG                       Requested image tag (required).
#   ENVIRONMENT_URL           Public URL of the deployed environment (required).
#   DEPLOYMENT_ID             Deployment ID from the start phase action output, finish phase only.
#   BROKER_RUN_ID             Infra broker run ID, finish phase only.
#   BROKER_RESULT             Broker step outcome, finish phase only.
#   HEALTH_RESULT             Health check step outcome, finish phase only.
#   SUMMARY_PATH              Directory holding deploy-summary.json, finish phase only.
#   RELEASE_TAG               Release tag used to find the merged release pull request, production finish phase only.
#   INCIDENT_LABEL            Label applied to a production incident when it exists (default: incident).
#   GITHUB_REPOSITORY         Owner/repository of the calling workflow (required).
#   GITHUB_RUN_ID             Calling workflow run ID (required).
#   GITHUB_RUN_ATTEMPT        Calling workflow run attempt (required).
#   GITHUB_SERVER_URL         GitHub server URL (default: https://github.com).
#   GITHUB_ENV                GitHub Actions environment file receiving the deployment ID (start phase).
#   GITHUB_OUTPUT             GitHub Actions output file receiving the deployment ID (start phase).
#   GITHUB_STEP_SUMMARY       GitHub Actions step summary file receiving the deploy summary (finish phase).
#
# Exit codes: 0 always; a visibility failure is reported as a workflow warning.
# -----------------------------------------------------------------------------

set -euo pipefail

readonly LIVE_STAGING_ENVIRONMENT_NAME="Live Staging"
readonly LIVE_PRODUCTION_ENVIRONMENT_NAME="Live Production"
readonly DEPLOYMENT_ID_VARIABLE="SHEPHERD_DEPLOYMENT_ID"
readonly DEPLOYMENT_ID_OUTPUT="deployment_id"
readonly RELEASE_COMMENT_MARKER="<!-- goat-it-shepherd:deployment -->"
readonly INCIDENT_MARKER="<!-- goat-it-shepherd:incident service=api environment=production -->"
readonly INCIDENT_TITLE="Production deploy incident — api"
readonly BROKER_REPOSITORY="antoinezanardi/goat-it-infra"
readonly SUMMARY_FILE_NAME="deploy-summary.json"
readonly RELEASE_BASE_BRANCH="main"
readonly RELEASE_PR_RESULT_LIMIT="10"
readonly OPEN_ISSUES_PAGE_SIZE="100"
readonly DEFAULT_INCIDENT_LABEL="incident"
readonly MAX_STATUS_DESCRIPTION_LENGTH=140
readonly UNKNOWN="unknown"

GITHUB_SERVER=""
APP_RUN_URL=""
CORRELATION_ID=""
DEPLOYMENT_ENVIRONMENT_NAME=""
SUMMARY_FILE=""
HAS_SUMMARY="false"
SUMMARY_INVALID="false"
BROKER_RUN_URL=""
RESULT_STATE=""
DEPLOYED_TAG="${UNKNOWN}"
DEPLOYED_DIGEST="${UNKNOWN}"
FAILED_DIGEST="${UNKNOWN}"
HEALTH_STATE="${UNKNOWN}"
MIGRATIONS_APPLIED="${UNKNOWN}"
AUDIT_LINE="${UNKNOWN}"
ROLLBACK_ATTEMPTED="false"
ROLLBACK_RESULT=""
ROLLBACK_FAILED_REF="${UNKNOWN}"
ROLLBACK_RECOVERED_TAG=""
ROLLBACK_RECOVERED_DIGEST=""
RELEASE_PR_NUMBER=""
RELEASE_PR_URL=""
INCIDENT_URL=""

function warn {
  echo "::warning::$*" >&2
}

function require_variables {
  local variable

  for variable in "$@"; do
    if [[ -z "${!variable:-}" ]]; then
      warn "${variable} is empty; the deployment visibility report is skipped."
      exit 0
    fi
  done
}

function resolve_environment_name {
  if [[ "${DEPLOYMENT_ENVIRONMENT}" == "preproduction" ]]; then
    DEPLOYMENT_ENVIRONMENT_NAME="${LIVE_STAGING_ENVIRONMENT_NAME}"

    return 0
  fi

  if [[ "${DEPLOYMENT_ENVIRONMENT}" == "production" ]]; then
    DEPLOYMENT_ENVIRONMENT_NAME="${LIVE_PRODUCTION_ENVIRONMENT_NAME}"

    return 0
  fi

  return 1
}

function truncate_status_description {
  local description="$1"

  if (( ${#description} > MAX_STATUS_DESCRIPTION_LENGTH )); then
    printf '%s...' "${description:0:MAX_STATUS_DESCRIPTION_LENGTH-3}"

    return 0
  fi

  printf '%s' "${description}"
}

function create_deployment {
  local ref="$1"
  local description="$2"
  local payload="$3"
  local production_environment="false"
  local body

  if [[ "${DEPLOYMENT_ENVIRONMENT}" == "production" ]]; then
    production_environment="true"
  fi

  body="$(jq -n \
    --arg ref "${ref}" \
    --arg environment "${DEPLOYMENT_ENVIRONMENT_NAME}" \
    --arg description "${description}" \
    --argjson payload "${payload}" \
    --argjson production_environment "${production_environment}" \
    '{ref: $ref, environment: $environment, description: $description, auto_merge: false, required_contexts: [], payload: $payload, production_environment: $production_environment}')"

  printf '%s' "${body}" | gh api --method POST "repos/${GITHUB_REPOSITORY}/deployments" --input - --jq '.id'
}

function create_status {
  local deployment_id="$1"
  local state="$2"
  local description="$3"
  local log_url="$4"
  local environment_link="$5"
  local body

  body="$(jq -n \
    --arg state "${state}" \
    --arg description "$(truncate_status_description "${description}")" \
    --arg log_url "${log_url}" \
    '{state: $state, description: $description, log_url: $log_url}')"

  if [[ -n "${environment_link}" ]]; then
    body="$(printf '%s' "${body}" | jq --arg environment_url "${environment_link}" '. + {environment_url: $environment_url}')"
  fi

  printf '%s' "${body}" | gh api --method POST "repos/${GITHUB_REPOSITORY}/deployments/${deployment_id}/statuses" --input - > /dev/null
}

function summary_value {
  local filter="$1"
  local fallback="$2"
  local value=""

  if [[ "${HAS_SUMMARY}" == "true" ]]; then
    value="$(jq -r "(${filter}) // empty" "${SUMMARY_FILE}" 2>/dev/null || true)"
  fi

  printf '%s' "${value:-${fallback}}"
}

function load_summary {
  if [[ -z "${SUMMARY_PATH:-}" ]]; then
    return 0
  fi

  SUMMARY_FILE="${SUMMARY_PATH}/${SUMMARY_FILE_NAME}"

  if [[ ! -f "${SUMMARY_FILE}" ]]; then
    return 0
  fi

  if jq -e . "${SUMMARY_FILE}" > /dev/null 2>&1; then
    HAS_SUMMARY="true"

    return 0
  fi

  SUMMARY_INVALID="true"
  warn "The deploy summary artifact is not valid JSON; the deployment record falls back to the broker and app health-step outcomes."
}

function read_audit_line {
  local audit_line=""

  if [[ "${HAS_SUMMARY}" == "true" ]]; then
    audit_line="$(jq -r '(.audit_lines // []) | map(select(length > 0)) | last // empty' "${SUMMARY_FILE}" 2>/dev/null || true)"
  fi

  printf '%s' "${audit_line:-${UNKNOWN}}"
}

function broker_run_url_from_id {
  if [[ -n "${BROKER_RUN_ID:-}" ]]; then
    printf '%s' "${GITHUB_SERVER}/${BROKER_REPOSITORY}/actions/runs/${BROKER_RUN_ID}"

    return 0
  fi

  printf '%s' "${APP_RUN_URL}"
}

function report_start {
  local payload
  local deployment_id=""

  payload="$(jq -n \
    --arg service "${SERVICE}" \
    --arg tag "${TAG}" \
    --arg correlation_id "${CORRELATION_ID}" \
    '{service: $service, tag: $tag, correlation_id: $correlation_id}')"

  if ! deployment_id="$(create_deployment "${DEPLOYMENT_REF}" "api ${TAG}" "${payload}")"; then
    warn "Could not create the ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record."

    return 0
  fi

  if [[ -n "${GITHUB_ENV:-}" ]]; then
    if ! printf '%s=%s\n' "${DEPLOYMENT_ID_VARIABLE}" "${deployment_id}" >> "${GITHUB_ENV}"; then
      warn "Could not write the deployment ID to GITHUB_ENV; the finish step falls back to GITHUB_OUTPUT or the correlation lookup."
    fi
  else
    warn "GITHUB_ENV is empty; the finish step falls back to GITHUB_OUTPUT or the correlation lookup."
  fi

  if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
    if ! printf '%s=%s\n' "${DEPLOYMENT_ID_OUTPUT}" "${deployment_id}" >> "${GITHUB_OUTPUT}"; then
      warn "Could not write the deployment ID to GITHUB_OUTPUT; the finish step falls back to GITHUB_ENV or the correlation lookup."
    fi
  else
    warn "GITHUB_OUTPUT is empty; the finish step falls back to GITHUB_ENV or the correlation lookup."
  fi

  if ! create_status "${deployment_id}" "queued" "api ${TAG} is queued" "${APP_RUN_URL}" "${ENVIRONMENT_URL}"; then
    warn "Could not create the queued status of the ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record."
  fi

  if ! create_status "${deployment_id}" "in_progress" "api ${TAG} is in progress" "${APP_RUN_URL}" "${ENVIRONMENT_URL}"; then
    warn "Could not create the in-progress status of the ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record."
  fi

  echo "Deployment ${deployment_id} records api ${TAG} in ${DEPLOYMENT_ENVIRONMENT_NAME}."
}

function report_recovered_deployment {
  local payload
  local recovered_deployment_id=""
  local description

  payload="$(jq -n \
    --arg service "${SERVICE}" \
    --arg tag "${ROLLBACK_RECOVERED_TAG}" \
    --arg correlation_id "${CORRELATION_ID}" \
    --arg recovered_from "${TAG}" \
    --arg recovered_digest "${ROLLBACK_RECOVERED_DIGEST}" \
    '{service: $service, tag: $tag, correlation_id: $correlation_id, recovered_from: $recovered_from, rollback: {recovered_tag: $tag, recovered_digest: $recovered_digest}}')"

  if ! recovered_deployment_id="$(create_deployment "${ROLLBACK_RECOVERED_TAG}" "api ${ROLLBACK_RECOVERED_TAG}" "${payload}")"; then
    warn "Could not create the recovered ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record for ${ROLLBACK_RECOVERED_TAG}."

    return 0
  fi

  description="api ${ROLLBACK_RECOVERED_TAG}: success, rollback recovered, digest=${ROLLBACK_RECOVERED_DIGEST:-${UNKNOWN}}, health=pass, migrations=${MIGRATIONS_APPLIED}"

  if ! create_status "${recovered_deployment_id}" "success" "${description}" "${BROKER_RUN_URL}" "${ENVIRONMENT_URL}"; then
    warn "Could not create the success status of the recovered ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record."
  fi
}

function find_release_pull_request {
  local pull_requests

  if [[ -z "${RELEASE_TAG:-}" ]]; then
    warn "RELEASE_TAG is empty; the release pull request lookup is skipped."

    return 0
  fi

  if ! pull_requests="$(gh pr list \
    --repo "${GITHUB_REPOSITORY}" \
    --state merged \
    --base "${RELEASE_BASE_BRANCH}" \
    --search "Release ${RELEASE_TAG} in:title" \
    --limit "${RELEASE_PR_RESULT_LIMIT}" \
    --json number,title)"; then
    warn "Could not list the merged release pull requests."

    return 0
  fi

  if ! printf '%s' "${pull_requests}" | jq -r --arg title "Release ${RELEASE_TAG}" 'map(select(.title == $title)) | first | .number // empty'; then
    warn "Could not parse the merged release pull requests."

    return 0
  fi
}

function upsert_release_comment {
  local body
  local comments
  local comment_id=""
  local body_payload

  if [[ -z "${RELEASE_PR_NUMBER}" ]]; then
    return 0
  fi

  body="${RELEASE_COMMENT_MARKER}
### Deployment visibility: api

- **Requested tag:** \`${TAG}\`
- **Deployed tag:** \`${DEPLOYED_TAG}\`
- **Digest:** \`${FAILED_DIGEST}\`
- **/health:** \`${HEALTH_STATE}\`
- **Migrations applied:** \`${MIGRATIONS_APPLIED}\`
- **Result:** \`${RESULT_STATE}\`
- **Broker run:** ${BROKER_RUN_URL}
- **Audit:** \`${AUDIT_LINE}\`"

  if [[ "${ROLLBACK_ATTEMPTED}" == "true" ]]; then
    body="${body}
- **Rollback:** result=\`${ROLLBACK_RESULT:-${UNKNOWN}}\`, failed ref=\`${ROLLBACK_FAILED_REF}\`, failed digest=\`${FAILED_DIGEST}\`, recovered tag=\`${ROLLBACK_RECOVERED_TAG:-${UNKNOWN}}\`, recovered digest=\`${ROLLBACK_RECOVERED_DIGEST:-${UNKNOWN}}\`"
  fi

  if [[ -n "${INCIDENT_URL}" ]]; then
    body="${body}
- **Incident:** ${INCIDENT_URL}"
  fi

  if ! comments="$(gh api --paginate --slurp "repos/${GITHUB_REPOSITORY}/issues/${RELEASE_PR_NUMBER}/comments")"; then
    warn "Could not list the release pull request comments."

    return 0
  fi

  if ! comment_id="$(printf '%s' "${comments}" | jq -r --arg marker "${RELEASE_COMMENT_MARKER}" '(add // []) | map(select((.body // "") | contains($marker))) | first | .id // empty')"; then
    warn "Could not parse the release pull request comments."

    return 0
  fi

  body_payload="$(printf '%s' "${body}" | jq -Rs '{body: .}')"

  if [[ -n "${comment_id}" ]]; then
    if ! printf '%s' "${body_payload}" | gh api --method PATCH "repos/${GITHUB_REPOSITORY}/issues/comments/${comment_id}" --input - > /dev/null; then
      warn "Could not update the deployment comment on the release pull request."
    fi

    return 0
  fi

  if ! printf '%s' "${body_payload}" | gh api --method POST "repos/${GITHUB_REPOSITORY}/issues/${RELEASE_PR_NUMBER}/comments" --input - > /dev/null; then
    warn "Could not create the deployment comment on the release pull request."
  fi
}

function upsert_incident {
  local incidents
  local incident_number=""
  local timestamp
  local body
  local labels="[]"
  local create_payload
  local created=""
  local created_number=""

  if ! incidents="$(gh api --paginate --slurp "repos/${GITHUB_REPOSITORY}/issues?state=open&per_page=${OPEN_ISSUES_PAGE_SIZE}")"; then
    warn "Could not list the open production incidents."

    return 0
  fi

  if ! incident_number="$(printf '%s' "${incidents}" | jq -r --arg marker "${INCIDENT_MARKER}" '(add // []) | map(select((has("pull_request") | not) and (((.body // "") | contains($marker))))) | first | .number // empty')"; then
    warn "Could not parse the open production incidents."

    return 0
  fi

  timestamp="$(summary_value '.generated_at' "$(date -u +%Y-%m-%dT%H:%M:%SZ)")"
  body="${INCIDENT_MARKER}
## Production deploy incident — api

- **Failed tag:** \`${TAG}\`
- **Failed ref:** \`${ROLLBACK_FAILED_REF}\`
- **Failed digest:** \`${FAILED_DIGEST}\`
- **Recovered tag:** \`${ROLLBACK_RECOVERED_TAG:-none}\`
- **Recovered digest:** \`${ROLLBACK_RECOVERED_DIGEST:-none}\`
- **/health:** \`${HEALTH_STATE}\`
- **Broker run:** ${BROKER_RUN_URL}
- **Audit:** \`${AUDIT_LINE}\`"

  if [[ -n "${RELEASE_PR_URL}" ]]; then
    body="${body}
- **Release pull request:** ${RELEASE_PR_URL}"
  fi

  body="${body}
- **Timestamp:** ${timestamp}"

  if [[ -n "${incident_number}" ]]; then
    if ! printf '%s' "${body}" | jq -Rs '{body: .}' | gh api --method PATCH "repos/${GITHUB_REPOSITORY}/issues/${incident_number}" --input - > /dev/null; then
      warn "Could not update the open production incident."

      return 0
    fi

    printf '%s' "${GITHUB_SERVER}/${GITHUB_REPOSITORY}/issues/${incident_number}"

    return 0
  fi

  if gh api "repos/${GITHUB_REPOSITORY}/labels/${INCIDENT_LABEL:-${DEFAULT_INCIDENT_LABEL}}" > /dev/null 2>&1; then
    labels="$(jq -n --arg label "${INCIDENT_LABEL:-${DEFAULT_INCIDENT_LABEL}}" '[$label]')"
  else
    warn "The '${INCIDENT_LABEL:-${DEFAULT_INCIDENT_LABEL}}' label does not exist; the production incident is created without a label."
  fi

  create_payload="$(jq -n --arg title "${INCIDENT_TITLE}" --arg body "${body}" --argjson labels "${labels}" '{title: $title, body: $body, labels: $labels}')"

  if ! created="$(printf '%s' "${create_payload}" | gh api --method POST "repos/${GITHUB_REPOSITORY}/issues" --input -)"; then
    warn "Could not create the production incident."

    return 0
  fi

  if ! created_number="$(printf '%s' "${created}" | jq -r '.number // empty')"; then
    warn "Could not parse the created production incident."

    return 0
  fi

  if [[ -z "${created_number}" ]]; then
    warn "The production incident was created without a readable number."

    return 0
  fi

  printf '%s' "${GITHUB_SERVER}/${GITHUB_REPOSITORY}/issues/${created_number}"
}

function write_step_summary {
  local effective_digest="${DEPLOYED_DIGEST}"

  if [[ -z "${GITHUB_STEP_SUMMARY:-}" ]]; then
    return 0
  fi

  if [[ "${ROLLBACK_ATTEMPTED}" == "true" ]]; then
    effective_digest="${FAILED_DIGEST}"
  fi

  if ! {
    echo "## Deploy summary — ${DEPLOYMENT_ENVIRONMENT_NAME}/${SERVICE}"
    echo
    echo "| Field | Value |"
    echo "|---|---|"
    echo "| Environment | \`${DEPLOYMENT_ENVIRONMENT_NAME}\` |"
    echo "| Service | \`${SERVICE}\` |"
    echo "| Requested tag | \`${TAG}\` |"
    echo "| Deployed tag | \`${DEPLOYED_TAG}\` |"
    echo "| Digest | \`${effective_digest}\` |"
    echo "| Health | \`${HEALTH_STATE}\` |"
    echo "| Migrations | \`${MIGRATIONS_APPLIED}\` |"
    echo "| Result | \`${RESULT_STATE}\` |"

    if [[ "${ROLLBACK_ATTEMPTED}" == "true" ]]; then
      echo "| Rollback | attempted, result=\`${ROLLBACK_RESULT:-${UNKNOWN}}\` |"
      echo "| Failed ref | \`${ROLLBACK_FAILED_REF}\` |"
      echo "| Failed digest | \`${FAILED_DIGEST}\` |"
      echo "| Recovered tag | \`${ROLLBACK_RECOVERED_TAG:-${UNKNOWN}}\` |"
      echo "| Recovered digest | \`${ROLLBACK_RECOVERED_DIGEST:-${UNKNOWN}}\` |"
    fi

    echo "| Broker run | ${BROKER_RUN_URL} |"
    echo "| Audit | \`${AUDIT_LINE}\` |"
    echo "| Deployments | ${GITHUB_SERVER}/${GITHUB_REPOSITORY}/deployments |"

    if [[ "${DEPLOYMENT_ENVIRONMENT}" == "production" ]]; then
      if [[ -n "${RELEASE_PR_URL}" ]]; then
        echo "| Release pull request | ${RELEASE_PR_URL} |"
      fi

      if [[ -n "${INCIDENT_URL}" ]]; then
        echo "| Incident | ${INCIDENT_URL} |"
      fi
    fi
  } >> "${GITHUB_STEP_SUMMARY}"; then
    warn "Could not write the deploy summary to the step summary."
  fi
}

function recover_deployment_id {
  local deployments
  local deployment_id=""

  if ! deployments="$(gh api --paginate --slurp "repos/${GITHUB_REPOSITORY}/deployments?per_page=100")"; then
    warn "Could not list the deployments to recover the start record; the finish step creates a replacement deployment."

    return 0
  fi

  if ! deployment_id="$(printf '%s' "${deployments}" | jq -r \
    --arg environment "${DEPLOYMENT_ENVIRONMENT_NAME}" \
    --arg correlation_id "${CORRELATION_ID}" \
    '[
       (add // [])[]
       | select(.environment == $environment)
       | (.payload | if type == "object" then . elif type == "string" then (fromjson? // {}) else {} end) as $payload
       | select($payload.correlation_id == $correlation_id)
       | select($payload.recovered_from == null)
       | .id
     ]
     | first // empty')"; then
    warn "Could not parse the deployments to recover the start record; the finish step creates a replacement deployment."

    return 0
  fi

  if [[ -z "${deployment_id}" ]]; then
    warn "Could not recover the start deployment by correlation ID; the finish step creates a replacement deployment."
  fi

  printf '%s' "${deployment_id}"
}

function report_finish {
  local broker_outcome="${BROKER_RESULT:-${UNKNOWN}}"
  local summary_result
  local health_outcome="${HEALTH_RESULT:-${UNKNOWN}}"
  local deployment_id="${DEPLOYMENT_ID:-}"
  local payload
  local deployment_state
  local description

  load_summary

  if [[ "${HAS_SUMMARY}" != "true" && "${SUMMARY_INVALID}" != "true" ]]; then
    warn "No deploy summary artifact was found; the deployment result falls back to the broker and app health-step outcomes."
  fi

  summary_result="$(summary_value '.result' "${broker_outcome}")"
  RESULT_STATE="failure"

  if [[ "${summary_result}" == "success" && "${health_outcome}" == "success" ]]; then
    RESULT_STATE="success"
  fi

  DEPLOYED_TAG="$(summary_value '.deployed_tag' "${UNKNOWN}")"
  DEPLOYED_DIGEST="$(summary_value '.digest' "${UNKNOWN}")"
  HEALTH_STATE="$(summary_value '.health' "${UNKNOWN}")"
  MIGRATIONS_APPLIED="$(summary_value '.migrations_applied' "${UNKNOWN}")"
  AUDIT_LINE="$(read_audit_line)"
  BROKER_RUN_URL="$(summary_value '.broker_run_url' "$(broker_run_url_from_id)")"
  ROLLBACK_ATTEMPTED="$(summary_value '.rollback.attempted' "false")"
  ROLLBACK_RESULT="$(summary_value '.rollback.result' "")"
  ROLLBACK_FAILED_REF="$(summary_value '.rollback.failed_ref' "${UNKNOWN}")"
  ROLLBACK_RECOVERED_TAG="$(summary_value '.rollback.recovered_tag' "")"
  ROLLBACK_RECOVERED_DIGEST="$(summary_value '.rollback.recovered_digest' "")"
  FAILED_DIGEST="${DEPLOYED_DIGEST}"

  if [[ "${FAILED_DIGEST}" == "${UNKNOWN}" && "${ROLLBACK_FAILED_REF}" == *"@"* ]]; then
    FAILED_DIGEST="${ROLLBACK_FAILED_REF##*@}"
  fi

  if [[ -z "${FAILED_DIGEST}" ]]; then
    FAILED_DIGEST="${UNKNOWN}"
  fi

  if [[ -z "${deployment_id}" ]]; then
    deployment_id="${SHEPHERD_DEPLOYMENT_ID:-}"
  fi

  if [[ -z "${deployment_id}" ]]; then
    deployment_id="$(recover_deployment_id)"
  fi

  if [[ -z "${deployment_id}" ]]; then
    payload="$(jq -n \
      --arg service "${SERVICE}" \
      --arg tag "${TAG}" \
      --arg correlation_id "${CORRELATION_ID}" \
      --arg result "${summary_result}" \
      '{service: $service, tag: $tag, correlation_id: $correlation_id, result: $result}')"

    if ! deployment_id="$(create_deployment "${DEPLOYMENT_REF}" "api ${TAG}" "${payload}")"; then
      deployment_id=""
      warn "Could not create the ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record; the attempted status is skipped."
    fi
  fi

  deployment_state="${RESULT_STATE}"

  if [[ "${ROLLBACK_ATTEMPTED}" == "true" && "${ROLLBACK_RESULT}" == "success" ]]; then
    deployment_state="failure"
  fi

  if [[ "${ROLLBACK_ATTEMPTED}" == "true" ]]; then
    description="api ${TAG}: ${deployment_state}, rollback=${ROLLBACK_RESULT:-${UNKNOWN}} -> ${ROLLBACK_RECOVERED_TAG:-${UNKNOWN}}"
  else
    description="api ${TAG}: ${deployment_state}, digest=${FAILED_DIGEST}, health=${HEALTH_STATE}"
  fi

  if [[ -n "${deployment_id}" ]] && ! create_status "${deployment_id}" "${deployment_state}" "${description}" "${BROKER_RUN_URL}" "${ENVIRONMENT_URL}"; then
    warn "Could not create the ${deployment_state} status of the ${DEPLOYMENT_ENVIRONMENT_NAME} deployment record."
  fi

  if [[ "${ROLLBACK_ATTEMPTED}" == "true" && "${ROLLBACK_RESULT}" == "success" ]]; then
    if [[ -n "${ROLLBACK_RECOVERED_TAG}" ]]; then
      report_recovered_deployment
    else
      warn "The deploy summary reports a successful rollback without a recovered tag; the recovered deployment record is skipped."
    fi
  fi

  if [[ "${DEPLOYMENT_ENVIRONMENT}" == "production" ]]; then
    RELEASE_PR_NUMBER="$(find_release_pull_request)"

    if [[ -n "${RELEASE_PR_NUMBER}" ]]; then
      RELEASE_PR_URL="${GITHUB_SERVER}/${GITHUB_REPOSITORY}/pull/${RELEASE_PR_NUMBER}"
    else
      warn "No merged release pull request titled 'Release ${RELEASE_TAG:-${TAG}}' was found; the release comment is skipped."
    fi

    if [[ "${deployment_state}" == "failure" || "${ROLLBACK_ATTEMPTED}" == "true" ]]; then
      INCIDENT_URL="$(upsert_incident)"
    fi

    upsert_release_comment
  fi

  write_step_summary
}

function main {
  require_variables GH_TOKEN PHASE DEPLOYMENT_ENVIRONMENT DEPLOYMENT_REF SERVICE TAG ENVIRONMENT_URL GITHUB_REPOSITORY GITHUB_RUN_ID GITHUB_RUN_ATTEMPT

  if ! resolve_environment_name; then
    warn "Unsupported DEPLOYMENT_ENVIRONMENT '${DEPLOYMENT_ENVIRONMENT}'; the deployment visibility report is skipped."
    exit 0
  fi

  GITHUB_SERVER="${GITHUB_SERVER_URL:-https://github.com}"
  APP_RUN_URL="${GITHUB_SERVER}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}"
  CORRELATION_ID="${GITHUB_REPOSITORY}-${GITHUB_RUN_ID}-${GITHUB_RUN_ATTEMPT}"
  INCIDENT_LABEL="${INCIDENT_LABEL:-${DEFAULT_INCIDENT_LABEL}}"

  if [[ "${PHASE}" == "start" ]]; then
    report_start

    return 0
  fi

  if [[ "${PHASE}" == "finish" ]]; then
    report_finish

    return 0
  fi

  warn "Unsupported PHASE '${PHASE}'; the deployment visibility report is skipped."
}

main "$@"
