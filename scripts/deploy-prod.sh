#!/bin/sh
# Production deploy on the VPS (run from repo root after git pull).
# Usage: ./scripts/deploy-prod.sh [.env.production]
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_ARG="${1:-.env.production}"

case "$ENV_ARG" in
  /*) ENV_FILE="$ENV_ARG" ;;
  *) ENV_FILE="$ROOT/$ENV_ARG" ;;
esac

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing env file: $ENV_FILE" >&2
  echo "On VPS: cp .env.production.example .env.production && edit values" >&2
  exit 1
fi

cd "$ROOT"

echo "==> Validate i18n JSON"
python3 -c "import json; json.load(open('src/messages/en.json')); json.load(open('src/messages/sr.json')); json.load(open('src/messages/de.json')); print('JSON OK')"

echo "==> Database migrations"
chmod +x scripts/migrate-with-psql.sh
./scripts/migrate-with-psql.sh

echo "==> Build and restart services"
docker compose -f docker-compose.prod.yml --env-file "$ENV_FILE" up -d --build

echo "==> Health check"
curl -fsS 'https://carcaredigital.com/api/health?ready=1' || {
  echo "Health check failed — inspect: docker compose -f docker-compose.prod.yml logs web --tail 80" >&2
  exit 1
}

echo "Deploy OK"
