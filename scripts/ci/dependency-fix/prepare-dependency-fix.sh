#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# prepare-dependency-fix.sh
#
# Description: Audits, applies and verifies an in-range dependency security fix, then writes the workflow summary.
#
# CI-only helper for the dependency security fix workflow. Audits the production
# closure and the full dependency tree, applies pnpm's in-range --fix=update
# resolution, verifies the candidate lockfile and manifests with the same
# blocking checks as CI, and writes the Markdown summary consumed by the
# pull-request or issue publisher.
#
# Outputs (to $GITHUB_OUTPUT when set, stdout otherwise):
#   status=clean|fixable|unfixable
#   summary_path=<path>
#   branch=fix/deps-security-fix
#   title=<conventional commit title>
# -----------------------------------------------------------------------------

set -euo pipefail
IFS=$'\n\t'

BRANCH="fix/deps-security-fix"
SUMMARY_FILE="${RUNNER_TEMP:-$(mktemp -d)}/dependency-fix-summary.md"
PROD_BEFORE="$(mktemp)"
FULL_BEFORE="$(mktemp)"
PROD_AFTER="$(mktemp)"
FULL_AFTER="$(mktemp)"
FIX_LOG="$(mktemp)"
DETAILS_FILE="$(mktemp)"
trap 'rm -f "$PROD_BEFORE" "$FULL_BEFORE" "$PROD_AFTER" "$FULL_AFTER" "$FIX_LOG" "$DETAILS_FILE"' EXIT

VERIFICATION_FAILED=false
TOOL_ERROR=false
STATUS=""
TITLE=""

write_output() {
  local key="$1"
  local value="$2"
  if [[ -n "${GITHUB_OUTPUT:-}" ]]; then
    printf '%s=%s\n' "$key" "$value" >> "$GITHUB_OUTPUT"
  else
    printf '%s=%s\n' "$key" "$value"
  fi
}

append_summary() {
  printf '%s\n' "$1" >> "$SUMMARY_FILE"
}

run_audit_json() {
  local label="$1"
  local json_path="$2"
  shift 2
  local exit_code=0
  "$@" > "$json_path" || exit_code=$?
  if [[ "$exit_code" -gt 1 ]]; then
    printf 'The %s audit failed with exit code %s.\n' "$label" "$exit_code" >&2
    cat "$json_path" >&2
    exit 1
  fi
  if ! jq -e . "$json_path" >/dev/null 2>&1; then
    printf 'The %s audit did not return valid JSON.\n' "$label" >&2
    cat "$json_path" >&2
    exit 1
  fi
}

advisory_line() {
  local json_path="$1"
  local scope="$2"
  jq -r --arg scope "$scope" '
    .advisories[]?
    | select($scope == "all" or .severity == "high" or .severity == "critical")
    | "| \(.github_advisory_id // "" | if . == "" then "n/a" else . end) | \(.severity) | \(.module_name) | `\(.vulnerable_versions)` | `\(.patched_versions // "none")` | \(.title) |"
  ' "$json_path"
}

advisory_paths() {
  local json_path="$1"
  local scope="$2"
  jq -r --arg scope "$scope" '
    .advisories[]?
    | select($scope == "all" or .severity == "high" or .severity == "critical")
    | . as $advisory
    | ($advisory.github_advisory_id // "" | if . == "" then "n/a" else . end) as $label
    | $advisory.findings[]?.paths[]?
    | "- \($label) (`\($advisory.module_name)`): `\(.)`"
  ' "$json_path"
}

first_advisory_id() {
  {
    advisory_line "$PROD_BEFORE" all
    advisory_line "$FULL_BEFORE" blocking
  } | awk -F'|' '
    NF > 2 {
      gsub(/^ +| +$/, "", $2)
      if (!found && $2 != "" && $2 != "n/a") {
        id = $2
        found = 1
      }
    }
    END { if (found) print id }
  '
}

verify_command() {
  local label="$1"
  shift
  local log_file
  log_file="$(mktemp)"
  local exit_code=0
  "$@" > "$log_file" 2>&1 || exit_code=$?
  if [[ "$exit_code" -eq 0 ]]; then
    append_summary "| $label | ✅ |"
  else
    append_summary "| $label | ❌ (exit $exit_code) |"
    VERIFICATION_FAILED=true
    {
      printf '\n<details><summary>%s output</summary>\n\n```\n' "$label"
      tail -n 40 "$log_file"
      printf '```\n</details>\n'
    } >> "$DETAILS_FILE"
  fi
  rm -f "$log_file"
}

verify_audit() {
  local label="$1"
  local json_path="$2"
  local scope="$3"
  shift 3
  local exit_code=0
  "$@" > "$json_path" || exit_code=$?
  if [[ "$exit_code" -gt 1 ]] || ! jq -e . "$json_path" >/dev/null 2>&1; then
    append_summary "| $label | ❌ tool error (exit $exit_code) |"
    VERIFICATION_FAILED=true
    TOOL_ERROR=true
    cat "$json_path" >&2
    return
  fi
  local remaining
  if [[ "$scope" == "prod" ]]; then
    remaining="$(jq '[.advisories[]?] | length' "$json_path")"
  else
    remaining="$(jq '[.advisories[]? | select(.severity == "high" or .severity == "critical")] | length' "$json_path")"
  fi
  if [[ "$remaining" -eq 0 ]]; then
    append_summary "| $label | ✅ |"
  else
    append_summary "| $label | ❌ ($remaining remaining) |"
    VERIFICATION_FAILED=true
  fi
}

write_clean_summary() {
  append_summary "# Dependency security fix"
  append_summary ""
  append_summary "No blocking dependency advisory was found on \`develop\`."
  append_summary ""
  append_summary "- Run: ${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY:-local}/actions/runs/${GITHUB_RUN_ID:-local}"
  append_summary "- Trigger: ${GITHUB_EVENT_NAME:-local}"
}

write_fix_summary_header() {
  append_summary "# Dependency security fix"
  append_summary ""
  append_summary "- Run: ${GITHUB_SERVER_URL:-https://github.com}/${GITHUB_REPOSITORY:-local}/actions/runs/${GITHUB_RUN_ID:-local}"
  append_summary "- Trigger: ${GITHUB_EVENT_NAME:-local}"
  append_summary ""
  append_summary "## Blocking advisories"
  append_summary ""
  append_summary "| GHSA | Severity | Package | Vulnerable | Patched | Title |"
  append_summary "|---|---|---|---|---|---|"
  {
    advisory_line "$PROD_BEFORE" all
    advisory_line "$FULL_BEFORE" blocking
  } | awk '!seen[$0]++' >> "$SUMMARY_FILE"
  append_summary ""
  append_summary "## Affected paths"
  append_summary ""
  PATHS_ROWS="$({
    advisory_paths "$PROD_BEFORE" all
    advisory_paths "$FULL_BEFORE" blocking
  } | awk '!seen[$0]++')"
  if [[ -n "$PATHS_ROWS" ]]; then
    printf '%s\n' "$PATHS_ROWS" >> "$SUMMARY_FILE"
  else
    append_summary "No path detail was returned by pnpm audit."
  fi
  append_summary ""
}

run_audit_json "production" "$PROD_BEFORE" pnpm audit --prod --audit-level=low --json
run_audit_json "full-tree" "$FULL_BEFORE" pnpm audit --audit-level=high --json

PROD_BLOCKING_COUNT="$(jq '[.advisories[]?] | length' "$PROD_BEFORE")"
FULL_BLOCKING_COUNT="$(jq '[.advisories[]? | select(.severity == "high" or .severity == "critical")] | length' "$FULL_BEFORE")"

if [[ "$PROD_BLOCKING_COUNT" -eq 0 && "$FULL_BLOCKING_COUNT" -eq 0 ]]; then
  write_clean_summary
  write_output status clean
  write_output summary_path "$SUMMARY_FILE"
  write_output branch "$BRANCH"
  write_output title ""
  if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    cat "$SUMMARY_FILE" >> "$GITHUB_STEP_SUMMARY"
  fi
  if [[ "${DRY_RUN:-false}" == "true" ]]; then
    cat "$SUMMARY_FILE"
  fi
  exit 0
fi

write_fix_summary_header

GHSA_ID="$(first_advisory_id)"
if [[ -n "$GHSA_ID" ]]; then
  TITLE="fix(deps): patch $GHSA_ID"
else
  TITLE="fix(deps): patch vulnerable dependencies"
fi

append_summary "## Fix"
append_summary ""
# Acceptable as the Markdown code span must stay literal
# shellcheck disable=SC2016
append_summary '`pnpm audit --prod --fix=update`'
if [[ "$FULL_BLOCKING_COUNT" -gt 0 ]]; then
  append_summary ""
  # Acceptable as the Markdown code span must stay literal
  # shellcheck disable=SC2016
  append_summary '`pnpm audit --fix=update`'
fi
append_summary ""

FIX_EXIT=0
pnpm audit --prod --fix=update > "$FIX_LOG" 2>&1 || FIX_EXIT=$?
if [[ "$FIX_EXIT" -gt 1 ]]; then
  printf 'pnpm audit --prod --fix=update failed with exit code %s.\n' "$FIX_EXIT" >&2
  cat "$FIX_LOG" >&2
  exit 1
fi
if [[ "$FULL_BLOCKING_COUNT" -gt 0 ]]; then
  FIX_EXIT=0
  pnpm audit --fix=update >> "$FIX_LOG" 2>&1 || FIX_EXIT=$?
  if [[ "$FIX_EXIT" -gt 1 ]]; then
    printf 'pnpm audit --fix=update failed with exit code %s.\n' "$FIX_EXIT" >&2
    cat "$FIX_LOG" >&2
    exit 1
  fi
fi

append_summary "<details><summary>Fix output</summary>"
append_summary ""
append_summary '```'
tail -n 40 "$FIX_LOG" >> "$SUMMARY_FILE"
append_summary '```'
append_summary "</details>"
append_summary ""
append_summary "The fixer's own summary counts the full dependency graph; the verification below is authoritative for the blocking scopes."
append_summary ""

CHANGED_FILES="$(git diff --name-only)"
UNEXPECTED_CHANGE=false
POLICY_EXCEPTION=false
while IFS= read -r changed_file; do
  [[ -z "$changed_file" ]] && continue
  case "$changed_file" in
    pnpm-lock.yaml | package.json) ;;
    pnpm-workspace.yaml) POLICY_EXCEPTION=true ;;
    *)
      if [[ ! "$changed_file" =~ ^packages/[^/]+/package\.json$ ]]; then
        UNEXPECTED_CHANGE=true
        printf 'Unexpected changed file: %s\n' "$changed_file" >&2
      fi
      ;;
  esac
done <<< "$CHANGED_FILES"
if [[ "$UNEXPECTED_CHANGE" == true ]]; then
  exit 1
fi

append_summary "## Verification"
append_summary ""
append_summary "| Check | Result |"
append_summary "|---|---|"
verify_command "pnpm install --frozen-lockfile" pnpm install --frozen-lockfile
verify_command "pnpm dedupe --check" pnpm dedupe --check
verify_audit "pnpm audit --prod --audit-level=low" "$PROD_AFTER" prod pnpm audit --prod --audit-level=low --json
verify_audit "pnpm audit --audit-level=high" "$FULL_AFTER" full pnpm audit --audit-level=high --json
verify_command "pnpm audit deprecations --prod" pnpm audit deprecations --prod
verify_command "pnpm audit engines" pnpm audit engines
verify_command "pnpm run check:licenses" pnpm run check:licenses
append_summary ""
if [[ -s "$DETAILS_FILE" ]]; then
  cat "$DETAILS_FILE" >> "$SUMMARY_FILE"
  append_summary ""
fi

append_summary "## Remaining advisories"
append_summary ""
append_summary "| Scope | GHSA | Severity | Package | Patched |"
append_summary "|---|---|---|---|---|"
if [[ "$TOOL_ERROR" == true ]]; then
  append_summary "| - | - | - | - | verification tool error |"
else
  REMAINING_ROWS="$({
    jq -r '.advisories[]? | "| production | \(.github_advisory_id // "" | if . == "" then "n/a" else . end) | \(.severity) | \(.module_name) | `\(.patched_versions // "none")` |"' "$PROD_AFTER"
    jq -r '.advisories[]? | select(.severity == "high" or .severity == "critical") | "| full tree | \(.github_advisory_id // "" | if . == "" then "n/a" else . end) | \(.severity) | \(.module_name) | `\(.patched_versions // "none")` |"' "$FULL_AFTER"
  } | awk '!seen[$0]++')"
  if [[ -n "$REMAINING_ROWS" ]]; then
    printf '%s\n' "$REMAINING_ROWS" >> "$SUMMARY_FILE"
  else
    append_summary "| - | None | - | - | - |"
  fi
fi
append_summary ""

append_summary "## Changed files"
append_summary ""
append_summary '```'
git diff --stat >> "$SUMMARY_FILE"
append_summary '```'
append_summary ""

if [[ "$POLICY_EXCEPTION" == true ]]; then
  append_summary "## Policy exception"
  append_summary ""
  append_summary "\`pnpm-workspace.yaml\` changed during the fix. Review the generated \`minimumReleaseAgeExclude\` or override entry (and record it in \`docs/dependencies.md\`) before merging."
  append_summary ""
fi

if [[ "$TOOL_ERROR" == true ]]; then
  printf 'A verification command failed with a tool error; see the summary.\n' >&2
  if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
    cat "$SUMMARY_FILE" >> "$GITHUB_STEP_SUMMARY"
  fi
  exit 1
fi

if [[ "$VERIFICATION_FAILED" == true || -z "$CHANGED_FILES" ]]; then
  STATUS="unfixable"
  append_summary "## Next step"
  append_summary ""
  append_summary "The in-range fix does not clear every blocking advisory. Run \`pnpm audit --fix\` manually, record the scoped override or \`minimumReleaseAgeExclude\` in \`docs/dependencies.md\`, and let the next workflow run verify the result."
else
  STATUS="fixable"
fi

write_output status "$STATUS"
write_output summary_path "$SUMMARY_FILE"
write_output branch "$BRANCH"
write_output title "$TITLE"

if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  cat "$SUMMARY_FILE" >> "$GITHUB_STEP_SUMMARY"
fi

if [[ "${DRY_RUN:-false}" == "true" ]]; then
  cat "$SUMMARY_FILE"
  echo
  echo "## Diff"
  git diff
fi
