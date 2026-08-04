#!/bin/sh
# Umami diagnostics + common fixes (run on VPS).
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${1:-$ROOT/.env.production}"
COMPOSE="docker compose -f $ROOT/docker-compose.prod.yml --env-file $ENV_FILE"

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing $ENV_FILE" >&2
  exit 1
fi

# shellcheck source=scripts/env-read.sh
. "$ROOT/scripts/env-read.sh"
DOMAIN="$(env_get "$ENV_FILE" DOMAIN)"

echo "=== Umami container ==="
$COMPOSE ps umami

echo ""
echo "=== APP_SECRET set? (must not be empty) ==="
$COMPOSE exec -T umami sh -c 'test -n "$APP_SECRET" && echo OK || echo MISSING'

echo ""
echo "=== Database migrate ==="
$COMPOSE exec -T umami sh -c 'cd /app && npx prisma migrate deploy' || true

echo ""
echo "=== API heartbeat ==="
$COMPOSE exec -T umami curl -fsS http://127.0.0.1:3000/umami/api/heartbeat || echo FAIL

echo ""
echo "=== Recent logs (errors) ==="
$COMPOSE logs umami --tail 40 2>&1 | tail -40

if [ -n "$DOMAIN" ]; then
  echo ""
  echo "=== Public heartbeat ==="
  curl -fsS "https://${DOMAIN}/umami/api/heartbeat" || echo FAIL
fi

echo ""
echo "Done. If Add website still fails:"
echo "  1) Log out of Umami, log in again with new password"
echo "  2) docker compose ... restart umami"
echo "  3) Try Add website again"
