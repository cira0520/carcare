#!/bin/sh
# Build + start Umami analytics (run on VPS after git pull).
# Usage: ./scripts/setup-umami.sh [.env.production]
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_ARG="${1:-.env.production}"

case "$ENV_ARG" in
  /*) ENV_FILE="$ENV_ARG" ;;
  *) ENV_FILE="$ROOT/$ENV_ARG" ;;
esac

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing env file: $ENV_FILE" >&2
  echo "" >&2
  echo "On VPS, create production env:" >&2
  echo "  cd $ROOT" >&2
  echo "  cp .env.production.example .env.production" >&2
  echo "  nano .env.production   # set DOMAIN, POSTGRES_*, UMAMI_APP_SECRET" >&2
  exit 1
fi

# shellcheck source=scripts/env-read.sh
. "$ROOT/scripts/env-read.sh"

COMPOSE="docker compose -f $ROOT/docker-compose.prod.yml --env-file $ENV_FILE"

UMAMI_APP_SECRET="$(env_require "$ENV_FILE" UMAMI_APP_SECRET)"
POSTGRES_USER="$(env_require "$ENV_FILE" POSTGRES_USER)"
POSTGRES_PASSWORD="$(env_require "$ENV_FILE" POSTGRES_PASSWORD)"
DOMAIN="$(env_require "$ENV_FILE" DOMAIN)"
POSTGRES_DB="$(env_get "$ENV_FILE" POSTGRES_DB)"
POSTGRES_DB="${POSTGRES_DB:-carcare}"

# silence unused-var if shellcheck
: "$UMAMI_APP_SECRET" "$POSTGRES_PASSWORD"

cd "$ROOT"

echo "==> Postgres up"
$COMPOSE up -d postgres
$COMPOSE exec -T postgres pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"

echo "==> Ensure umami database"
chmod +x "$ROOT/scripts/ensure-umami-db.sh"
"$ROOT/scripts/ensure-umami-db.sh" "$ENV_FILE"

echo "==> Build Umami image (first run ~10–15 min)"
$COMPOSE build umami

echo "==> Start Umami + Caddy"
$COMPOSE up -d umami caddy

echo "==> Wait for Umami (up to 5 min)"
i=0
while [ "$i" -lt 60 ]; do
  if $COMPOSE exec -T umami curl -fsS http://127.0.0.1:3000/umami 2>/dev/null | grep -qi umami; then
    echo "Umami is responding on /umami"
    break
  fi
  i=$((i + 1))
  sleep 5
done

$COMPOSE ps umami caddy
echo ""
echo "Open: https://${DOMAIN}/umami"
echo "Login: admin / umami  (change password immediately)"
echo ""
echo "If Add website fails in the UI, run:"
echo "  UMAMI_PASSWORD=<new password> ./scripts/create-umami-website.sh ${ENV_FILE}"
