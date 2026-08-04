#!/bin/sh
# Ensure Umami Postgres database exists (safe on every deploy).
# Usage: ./scripts/ensure-umami-db.sh
set -eu

ENV_FILE="${1:-.env.production}"
COMPOSE="docker compose -f docker-compose.prod.yml --env-file ${ENV_FILE}"

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE" >&2
  exit 1
fi

# shellcheck disable=SC1090
. "$ENV_FILE"

PGUSER="${POSTGRES_USER:?POSTGRES_USER not set}"
PGDB="${POSTGRES_DB:-carcare}"

echo "Ensuring database 'umami' exists..."
$COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -tc \
  "SELECT 1 FROM pg_database WHERE datname = 'umami'" | grep -q 1 \
  || $COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -c "CREATE DATABASE umami;"

echo "Umami database OK."
