#!/bin/sh
# Ensure Umami Postgres database exists (safe on every deploy).
# Usage: ./scripts/ensure-umami-db.sh [.env.production]
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_ARG="${1:-.env.production}"

case "$ENV_ARG" in
  /*) ENV_FILE="$ENV_ARG" ;;
  *) ENV_FILE="$ROOT/$ENV_ARG" ;;
esac

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing env file: $ENV_FILE" >&2
  echo "Create it: cp .env.production.example .env.production && nano .env.production" >&2
  exit 1
fi

# shellcheck source=scripts/env-read.sh
. "$ROOT/scripts/env-read.sh"

COMPOSE="docker compose -f $ROOT/docker-compose.prod.yml --env-file $ENV_FILE"

PGUSER="$(env_require "$ENV_FILE" POSTGRES_USER)"
PGDB="$(env_get "$ENV_FILE" POSTGRES_DB)"
PGDB="${PGDB:-carcare}"

echo "Ensuring database 'umami' exists..."
$COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -tc \
  "SELECT 1 FROM pg_database WHERE datname = 'umami'" | grep -q 1 \
  || $COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -c "CREATE DATABASE umami;"

echo "Umami database OK."
