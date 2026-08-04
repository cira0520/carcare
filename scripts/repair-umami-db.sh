#!/bin/sh
# Fix Umami DB schema drift (e.g. missing website.share_id).
# Safe when Umami has no analytics data yet — drops and recreates the umami database.
# Usage: ./scripts/repair-umami-db.sh [.env.production] [--force]
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_ARG=".env.production"
FORCE=""

for arg in "$@"; do
  case "$arg" in
    --force) FORCE="1" ;;
    /*) ENV_ARG="$arg" ;;
    *) ENV_ARG="$arg" ;;
  esac
done

case "$ENV_ARG" in
  /*) ENV_FILE="$ENV_ARG" ;;
  *) ENV_FILE="$ROOT/$ENV_ARG" ;;
esac

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing env file: $ENV_FILE" >&2
  exit 1
fi

# shellcheck source=scripts/env-read.sh
. "$ROOT/scripts/env-read.sh"

COMPOSE="docker compose -f $ROOT/docker-compose.prod.yml --env-file $ENV_FILE"
PGUSER="$(env_require "$ENV_FILE" POSTGRES_USER)"
PGDB="$(env_get "$ENV_FILE" POSTGRES_DB)"
PGDB="${PGDB:-carcare}"

schema_ok() {
  $COMPOSE exec -T postgres psql -U "$PGUSER" -d umami -tc \
    "SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'website' AND column_name = 'share_id'
     LIMIT 1;" 2>/dev/null | grep -q 1
}

echo "=== Umami schema check ==="
if schema_ok; then
  echo "OK: website.share_id exists — no repair needed."
  exit 0
fi

echo "WARN: website.share_id missing — schema out of sync with Umami v2.18.1."
echo "This usually means an old/partial Umami database was reused."
echo ""

EVENT_COUNT="$($COMPOSE exec -T postgres psql -U "$PGUSER" -d umami -tc \
  "SELECT COUNT(*) FROM website_event;" 2>/dev/null | tr -d ' ' || echo "?")"
WEBSITE_COUNT="$($COMPOSE exec -T postgres psql -U "$PGUSER" -d umami -tc \
  "SELECT COUNT(*) FROM website;" 2>/dev/null | tr -d ' ' || echo "?")"

echo "Current data: websites=${WEBSITE_COUNT:-?}, events=${EVENT_COUNT:-?}"
echo ""

if [ -z "$FORCE" ] && [ "${EVENT_COUNT:-0}" != "0" ] && [ "${EVENT_COUNT:-?}" != "?" ]; then
  echo "Refusing to reset — Umami already has event data." >&2
  echo "Re-run with --force only if you accept losing Umami analytics data:" >&2
  echo "  $0 ${ENV_FILE} --force" >&2
  exit 1
fi

if [ -z "$FORCE" ]; then
  echo "Will DROP and recreate database 'umami' (analytics data will be lost)."
  echo "Press Ctrl+C within 5s to abort..."
  sleep 5
fi

echo "==> Stop Umami"
$COMPOSE stop umami

echo "==> Terminate connections to umami"
$COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -c \
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'umami' AND pid <> pg_backend_pid();" \
  >/dev/null 2>&1 || true

echo "==> Drop and recreate database umami"
$COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -c "DROP DATABASE IF EXISTS umami;"
$COMPOSE exec -T postgres psql -U "$PGUSER" -d "$PGDB" -c "CREATE DATABASE umami;"

echo "==> Start Umami (runs prisma migrate deploy via entrypoint)"
$COMPOSE up -d umami

chmod +x "$ROOT/scripts/umami-wait.sh"
"$ROOT/scripts/umami-wait.sh" "$ENV_FILE"

echo "==> Verify schema"
if schema_ok; then
  echo "Repair complete — website.share_id exists."
  echo ""
  echo "Next:"
  echo "  ./scripts/create-umami-website.sh ${ENV_FILE}"
else
  echo "Repair failed — share_id still missing." >&2
  $COMPOSE logs umami --tail 40 >&2
  exit 1
fi
