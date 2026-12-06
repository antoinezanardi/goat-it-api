#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# image-smoke.sh
#
# Description: Runs the production image migrations against a disposable MongoDB container.
#
# Usage: scripts/ci/migrations/image-smoke.sh
# -----------------------------------------------------------------------------

set -euo pipefail

MONGO_IMAGE="$(docker compose -f docker/goat-it-api-acceptance-tests/docker-compose.yml config --images | sed -n '1p')"
readonly MONGO_IMAGE
readonly RUN_ID="${GITHUB_RUN_ID:-local}"
readonly NETWORK="goat-it-migrations-smoke-${RUN_ID}"
readonly MONGO_CONTAINER="goat-it-migrations-smoke-mongo-${RUN_ID}"
readonly DATABASE="goat-it-migrations-smoke"
EXPECTED_MIGRATIONS="$(find migrations -maxdepth 1 -type f -name '[0-9]*.ts' | wc -l | tr -d ' ')"
readonly EXPECTED_MIGRATIONS

cleanup() {
  docker rm -f "${MONGO_CONTAINER}" >/dev/null 2>&1 || true
  docker network rm "${NETWORK}" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker network create "${NETWORK}" >/dev/null
docker run -d --name "${MONGO_CONTAINER}" --network "${NETWORK}" "${MONGO_IMAGE}" >/dev/null

for attempt in $(seq 1 30); do
  if docker exec "${MONGO_CONTAINER}" mongosh --quiet --eval 'db.adminCommand({ ping: 1 })' >/dev/null 2>&1; then
    break
  fi
  if [[ "${attempt}" -eq 30 ]]; then
    echo "MongoDB did not become healthy." >&2
    exit 1
  fi
  sleep 1
done

common_args=(
  --rm
  --network "${NETWORK}"
  -e "MONGODB_HOST=${MONGO_CONTAINER}"
  -e "MONGODB_PORT=27017"
  -e "MONGODB_DATABASE=${DATABASE}"
  goat-it-api
)

docker run "${common_args[@]}" \
  ./node_modules/.bin/migrate-mongo status --file configs/migrations/migrate-mongo.config.mjs
docker run "${common_args[@]}" \
  ./node_modules/.bin/migrate-mongo up --file configs/migrations/migrate-mongo.config.mjs

rows="$(docker exec "${MONGO_CONTAINER}" mongosh "${DATABASE}" --quiet --eval 'db.migration_changelog.countDocuments()')"
if [[ "${rows}" != "${EXPECTED_MIGRATIONS}" ]]; then
  echo "Expected ${EXPECTED_MIGRATIONS} changelog rows, got ${rows}." >&2
  exit 1
fi

echo "Image migration smoke passed (${rows} migrations applied)."
