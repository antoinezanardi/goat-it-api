#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# run-sweep.sh
#
# Description: Recreates and seeds the capacity stack before every endpoint sweep,
#   builds the production image, sweeps the question list and random-search read
#   paths, and records the raw k6 results plus one CAPACITY_RESET line per reset
#   under docs/audits/capacity-tests/. A warm-cache reset measured 13-15 s on the
#   reference host with the full dataset reseed; a first reset with a cold image
#   build measured 60 s.
#
# Usage: pnpm run perf:capacity
#
# Fails before setup on an invalid start/max rate (non-positive integer or start above max) and fails the run when a k6 run exits non-zero.
#
# Environment overrides:
#   CAPACITY_ENDPOINTS            space-separated endpoints (default "list random")
#   CAPACITY_START_RATE           first arrival rate in req/s (default 5)
#   CAPACITY_MAX_RATE             highest arrival rate to try (default 800)
#   CAPACITY_DURATION             k6 duration per rate (default 60s)
#   CAPACITY_QUESTION_COUNT       seeded questions (default 20000)
#   CAPACITY_QUESTION_THEME_COUNT seeded themes (default 500)
#   CAPACITY_KEEP_STACK           set to 1 to keep the final endpoint stack after the run
#                                 (the first reset removes any stack from a previous run)
# -----------------------------------------------------------------------------
set -euo pipefail

SCRIPT_DIRECTORY="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

REPOSITORY_ROOT="$(cd "${SCRIPT_DIRECTORY}/../.." && pwd)"

COMPOSE_FILE="${REPOSITORY_ROOT}/docker/goat-it-api-capacity-tests/docker-compose.yml"

RESULTS_DIRECTORY="${REPOSITORY_ROOT}/docs/audits/capacity-tests/$(date -u +%Y%m%dT%H%M%SZ)"

RESULTS_FILE="${RESULTS_DIRECTORY}/capacity-results.txt"

CAPACITY_ENDPOINTS="${CAPACITY_ENDPOINTS:-list random}"

CAPACITY_START_RATE="${CAPACITY_START_RATE:-5}"

CAPACITY_MAX_RATE="${CAPACITY_MAX_RATE:-800}"

CAPACITY_DURATION="${CAPACITY_DURATION:-60s}"

CAPACITY_QUESTION_COUNT="${CAPACITY_QUESTION_COUNT:-20000}"

CAPACITY_QUESTION_THEME_COUNT="${CAPACITY_QUESTION_THEME_COUNT:-500}"

CAPACITY_KEEP_STACK="${CAPACITY_KEEP_STACK:-0}"

CAPACITY_DATABASE="goat-it-capacity-tests"

CAPACITY_MONGODB_PORT="27218"

CAPACITY_GAME_API_KEY="capacity-test-game-key-240"

CAPACITY_BASE_URL="http://api:3000"

LATENCY_TARGET_MS="250"

MAX_ERROR_RATE="0.001"

MINIMUM_DELIVERY_RATIO="0.95"

REFINE_GAP_RATIO="10"

REFINE_MINIMUM_GAP="5"

LAST_RESULT_LINE=""

log() {
  printf '%s\n' "$*"
}

validate_positive_integer() {
  local name="$1"
  local value="$2"

  if [[ ! "$value" =~ ^[1-9][0-9]*$ ]]; then
    log "Invalid ${name} value '${value}': expected a positive integer with no sign and no leading zeros."
    return 1
  fi
}

validate_rates() {
  validate_positive_integer "CAPACITY_START_RATE" "$CAPACITY_START_RATE" || return 1
  validate_positive_integer "CAPACITY_MAX_RATE" "$CAPACITY_MAX_RATE" || return 1

  if (( CAPACITY_START_RATE > CAPACITY_MAX_RATE )); then
    log "CAPACITY_START_RATE (${CAPACITY_START_RATE}) must not exceed CAPACITY_MAX_RATE (${CAPACITY_MAX_RATE})."
    return 1
  fi
}

cleanup() {
  if [[ "$CAPACITY_KEEP_STACK" == "1" ]]; then
    log "Keeping the capacity stack (CAPACITY_KEEP_STACK=1)."
    return
  fi

  docker compose -f "$COMPOSE_FILE" down --volumes --remove-orphans >/dev/null 2>&1 || true
}

wait_for_stack() {
  log "Building the production image and waiting for readiness..."
  docker compose -f "$COMPOSE_FILE" up -d --build --wait mongo api
}

seed_dataset() {
  log "Seeding ${CAPACITY_QUESTION_COUNT} questions across ${CAPACITY_QUESTION_THEME_COUNT} themes..."

  MONGODB_HOST="127.0.0.1" \
    MONGODB_PORT="$CAPACITY_MONGODB_PORT" \
    MONGODB_DATABASE="$CAPACITY_DATABASE" \
    CAPACITY_QUESTION_COUNT="$CAPACITY_QUESTION_COUNT" \
    CAPACITY_QUESTION_THEME_COUNT="$CAPACITY_QUESTION_THEME_COUNT" \
    pnpm exec tsx "${REPOSITORY_ROOT}/scripts/perf/seed-dataset/seed-dataset.ts"
}

reset_stack() {
  local endpoint="$1"
  local started_at
  local elapsed_seconds

  started_at="$(date +%s)"
  log "Recreating the capacity stack for the ${endpoint} sweep..."
  docker compose -f "$COMPOSE_FILE" down --volumes --remove-orphans
  wait_for_stack
  seed_dataset
  elapsed_seconds="$(( $(date +%s) - started_at ))"
  printf 'CAPACITY_RESET endpoint=%s elapsed=%ss\n' "$endpoint" "$elapsed_seconds" | tee -a "$RESULTS_FILE"
}

run_rate() {
  local endpoint="$1"
  local rate="$2"
  local log_file="${RESULTS_DIRECTORY}/${endpoint}-${rate}rps.log"
  local k6_status=0

  docker compose -f "$COMPOSE_FILE" run --rm -T k6 run \
    -e ENDPOINT="$endpoint" \
    -e RATE="$rate" \
    -e DURATION="$CAPACITY_DURATION" \
    -e BASE_URL="$CAPACITY_BASE_URL" \
    -e GAME_API_KEY="$CAPACITY_GAME_API_KEY" \
    /scripts/sweep.ts > "$log_file" 2>&1 || k6_status=$?

  if (( k6_status != 0 )); then
    log "  ${endpoint} at ${rate} req/s exited with status ${k6_status}; see ${log_file}."
    return 1
  fi

  LAST_RESULT_LINE="$(grep -E '^CAPACITY_RESULT ' "$log_file" | tail -n 1 || true)"

  if [[ -z "$LAST_RESULT_LINE" ]]; then
    log "  ${endpoint} at ${rate} req/s produced no CAPACITY_RESULT line; see ${log_file}."
    return 1
  fi

  printf '%s\n' "$LAST_RESULT_LINE" >> "$RESULTS_FILE"
}

extract_field() {
  local line="$1"
  local field="$2"

  printf '%s\n' "$line" | tr ' ' '\n' | awk -F= -v field="$field" '$1 == field { print $2; exit }'
}

is_rate_sustainable() {
  local line="$1"
  local rate="$2"
  local actual_rps
  local error_rate
  local dropped
  local p95

  actual_rps="$(extract_field "$line" "actualRps")"
  error_rate="$(extract_field "$line" "errorRate")"
  dropped="$(extract_field "$line" "dropped")"
  p95="$(extract_field "$line" "p95")"

  if [[ -z "$actual_rps" || -z "$error_rate" || -z "$dropped" || -z "$p95" ]]; then
    return 1
  fi

  awk -v actual="$actual_rps" -v target="$rate" -v ratio="$MINIMUM_DELIVERY_RATIO" 'BEGIN { exit !(actual >= target * ratio) }' || return 1
  awk -v error="$error_rate" -v maximum="$MAX_ERROR_RATE" 'BEGIN { exit !(error < maximum) }' || return 1
  [[ "$dropped" == "0" ]] || return 1
  awk -v p95="$p95" -v target="$LATENCY_TARGET_MS" 'BEGIN { exit !(p95 <= target) }' || return 1

  return 0
}

compute_minimum_gap() {
  local last_sustainable="$1"
  local relative_gap=$(( last_sustainable * REFINE_GAP_RATIO / 100 ))
  local minimum_gap="$REFINE_MINIMUM_GAP"

  if (( relative_gap > minimum_gap )); then
    minimum_gap="$relative_gap"
  fi

  printf '%s\n' "$minimum_gap"
}

sweep_endpoint() {
  local endpoint="$1"
  local rate="$CAPACITY_START_RATE"
  local last_sustainable=0
  local first_breaking=0
  local gap=0
  local minimum_gap=0
  local midpoint=0

  while (( rate <= CAPACITY_MAX_RATE )); do
    log "  ${endpoint}: ${rate} req/s..."

    if ! run_rate "$endpoint" "$rate"; then
      return 1
    fi

    if is_rate_sustainable "$LAST_RESULT_LINE" "$rate"; then
      last_sustainable="$rate"

      if (( rate == CAPACITY_MAX_RATE )); then
        break
      fi

      if (( rate * 2 > CAPACITY_MAX_RATE )); then
        rate="$CAPACITY_MAX_RATE"
      else
        rate=$(( rate * 2 ))
      fi

      continue
    fi

    first_breaking="$rate"
    break
  done

  if (( first_breaking == 0 )); then
    log "  ${endpoint}: no breaking point reached up to ${CAPACITY_MAX_RATE} req/s."
    return 1
  fi

  if (( last_sustainable == 0 )); then
    log "  ${endpoint}: the start rate ${CAPACITY_START_RATE} req/s is already breaking."
    return 1
  fi

  gap=$(( first_breaking - last_sustainable ))
  minimum_gap="$(compute_minimum_gap "$last_sustainable")"

  while (( gap > minimum_gap )); do
    midpoint=$(( (last_sustainable + first_breaking) / 2 ))

    if (( midpoint <= last_sustainable || midpoint >= first_breaking )); then
      break
    fi

    log "  ${endpoint}: refining at ${midpoint} req/s..."

    if ! run_rate "$endpoint" "$midpoint"; then
      return 1
    fi

    if is_rate_sustainable "$LAST_RESULT_LINE" "$midpoint"; then
      last_sustainable="$midpoint"
    else
      first_breaking="$midpoint"
    fi

    gap=$(( first_breaking - last_sustainable ))
    minimum_gap="$(compute_minimum_gap "$last_sustainable")"
  done

  log "  ${endpoint}: sustainable ${last_sustainable} req/s, breaking ${first_breaking} req/s."
}

main() {
  validate_rates || return 1

  command -v docker >/dev/null 2>&1 || { log "docker is required."; return 1; }
  command -v pnpm >/dev/null 2>&1 || { log "pnpm is required."; return 1; }

  docker info >/dev/null 2>&1 || { log "The Docker daemon is not running."; return 1; }

  mkdir -p "$RESULTS_DIRECTORY"
  : > "$RESULTS_FILE"
  trap cleanup EXIT

  log "Capacity sweep results: ${RESULTS_DIRECTORY}"
  log "Each endpoint sweep recreates and reseeds the capacity stack."

  local failures=0
  local endpoint
  local -a endpoints

  read -r -a endpoints <<< "$CAPACITY_ENDPOINTS"

  for endpoint in "${endpoints[@]}"; do
    reset_stack "$endpoint"

    log "Sweeping ${endpoint}..."

    if ! sweep_endpoint "$endpoint"; then
      failures=1
    fi
  done

  log ""
  log "Raw results: ${RESULTS_FILE}"

  if (( failures != 0 )); then
    log "At least one endpoint did not bracket its breaking point."
    return 1
  fi

  log "Capacity sweep completed."
}

main "$@"
