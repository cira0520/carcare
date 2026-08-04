#!/bin/sh
# Build + start Umami analytics (run on VPS after git pull).
set -eu
cd "$(dirname "$0")/.."
ENV_FILE="${1:-.env.production}"
COMPOSE="docker compose -f docker-compose.prod.yml --env-file ${ENV_FILE}"

if [ ! -f "$ENV_FILE" ]; then
  echo "Copy .env.production.example → .env.production first." >&2
  exit 1
fi

# shellcheck disable=SC1090
. "$ENV_FILE"

for var in UMAMI_APP_SECRET POSTGRES_USER POSTGRES_PASSWORD DOMAIN; do
  eval "val=\${$var:-}"
  if [ -z "$val" ]; then
    echo "Missing $var in $ENV_FILE" >&2
    exit 1
  fi
done

echo "==> Postgres up"
$COMPOSE up -d postgres
$COMPOSE exec -T postgres pg_isready -U "$POSTGRES_USER" -d "${POSTGRES_DB:-carcare}"

echo "==> Ensure umami database"
chmod +x scripts/ensure-umami-db.sh
./scripts/ensure-umami-db.sh "$ENV_FILE"

echo "==> Build Umami image (first run ~10–15 min)"
$COMPOSE build umami

echo "==> Start Umami + Caddy"
$COMPOSE up -d umami caddy

echo "==> Wait for Umami"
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
