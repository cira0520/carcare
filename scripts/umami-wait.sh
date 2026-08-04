#!/bin/sh
# Wait until Umami responds inside the container (up to ~5 min).
# Usage: ./scripts/umami-wait.sh [.env.production] [max_attempts]
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_ARG="${1:-.env.production}"
MAX="${2:-60}"

case "$ENV_ARG" in
  /*) ENV_FILE="$ENV_ARG" ;;
  *) ENV_FILE="$ROOT/$ENV_ARG" ;;
esac

if [ ! -f "$ENV_FILE" ]; then
  echo "Missing env file: $ENV_FILE" >&2
  exit 1
fi

COMPOSE="docker compose -f $ROOT/docker-compose.prod.yml --env-file $ENV_FILE"

echo "==> Waiting for Umami (up to $((MAX * 5))s)..."
i=0
while [ "$i" -lt "$MAX" ]; do
  if $COMPOSE exec -T umami curl -fsS http://127.0.0.1:3000/umami/api/heartbeat >/dev/null 2>&1; then
    echo "Umami is ready."
    exit 0
  fi
  i=$((i + 1))
  if [ "$i" -eq 1 ] || [ $((i % 6)) -eq 0 ]; then
    echo "  attempt ${i}/${MAX} — server not up yet, retrying in 5s..."
  fi
  sleep 5
done

echo "Umami did not become ready in time." >&2
echo "Recent logs:" >&2
$COMPOSE logs umami --tail 50 >&2
exit 1
