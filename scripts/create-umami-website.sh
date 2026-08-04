#!/bin/sh
# Create an Umami website via API (works when the UI shows "Unexpected end of JSON input").
# Usage: ./scripts/create-umami-website.sh [.env.production] [name] [domain]
set -eu

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ENV_ARG="${1:-.env.production}"
WEBSITE_NAME="${2:-CarCare Digital}"
WEBSITE_DOMAIN="${3:-}"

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

DOMAIN="$(env_get "$ENV_FILE" DOMAIN)"
UMAMI_USER="$(env_get "$ENV_FILE" UMAMI_USERNAME)"
UMAMI_PASS="$(env_get "$ENV_FILE" UMAMI_PASSWORD)"

UMAMI_USER="${UMAMI_USER:-admin}"
UMAMI_PASS="${UMAMI_PASS:-umami}"
WEBSITE_DOMAIN="${WEBSITE_DOMAIN:-${DOMAIN:-carcaredigital.com}}"

json_field() {
  field="$1"
  python3 -c "
import json, sys
raw = sys.stdin.read().strip()
if not raw:
    print('', end='')
    sys.exit(1)
data = json.loads(raw)
val = data.get('$field')
print(val if val is not None else '', end='')
"
}

http_post_json() {
  url="$1"
  body="$2"
  token="${3:-}"
  if [ -n "$token" ]; then
    curl -sS -w '\n%{http_code}' -X POST "$url" \
      -H 'Content-Type: application/json' \
      -H "Authorization: Bearer $token" \
      -d "$body"
  else
    curl -sS -w '\n%{http_code}' -X POST "$url" \
      -H 'Content-Type: application/json' \
      -d "$body"
  fi
}

split_body_status() {
  # last line = HTTP status, everything before = body
  body="$(printf '%s' "$1" | sed '$d')"
  status="$(printf '%s' "$1" | tail -1)"
}

echo "==> Ensure Umami is running"
$COMPOSE up -d umami >/dev/null

echo "==> Wait for Umami to accept connections"
"$ROOT/scripts/umami-wait.sh" "$ENV_FILE"

echo "==> Login as ${UMAMI_USER}"
login_payload="$(printf '{"username":"%s","password":"%s"}' "$UMAMI_USER" "$UMAMI_PASS")"
login_raw="$($COMPOSE exec -T umami curl -sS -w '\n%{http_code}' -X POST \
  http://127.0.0.1:3000/umami/api/auth/login \
  -H 'Content-Type: application/json' \
  -d "$login_payload")"
split_body_status "$login_raw"

if [ "$status" != "200" ] || [ -z "$body" ]; then
  echo "Login failed (HTTP ${status}). Body:" >&2
  echo "$body" >&2
  echo "" >&2
  if [ "$status" = "000" ]; then
    echo "Could not reach Umami on port 3000. Check: docker compose logs umami --tail 50" >&2
  fi
  echo "Set UMAMI_USERNAME and UMAMI_PASSWORD in ${ENV_FILE}" >&2
  exit 1
fi

TOKEN="$(printf '%s' "$body" | json_field token)" || true
if [ -z "$TOKEN" ]; then
  echo "Login response missing token:" >&2
  echo "$body" >&2
  exit 1
fi

echo "==> Create website: name=${WEBSITE_NAME}, domain=${WEBSITE_DOMAIN}"
create_payload="$(printf '{"name":"%s","domain":"%s"}' "$WEBSITE_NAME" "$WEBSITE_DOMAIN")"
create_raw="$($COMPOSE exec -T umami curl -sS -w '\n%{http_code}' -X POST \
  http://127.0.0.1:3000/umami/api/websites \
  -H 'Content-Type: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -d "$create_payload")"
split_body_status "$create_raw"

if [ "$status" != "200" ] || [ -z "$body" ]; then
  echo "Create website failed (HTTP ${status}). Body:" >&2
  if [ -z "$body" ]; then
    echo "(empty response — check: ./scripts/umami-doctor.sh)" >&2
  else
    echo "$body" >&2
  fi
  echo "" >&2
  echo "Recent Umami logs:" >&2
  $COMPOSE logs umami --tail 30 >&2
  if $COMPOSE logs umami --tail 30 2>&1 | grep -q 'share_id'; then
    echo "" >&2
    echo "Schema drift detected. Run:" >&2
    echo "  ./scripts/repair-umami-db.sh ${ENV_FILE}" >&2
  fi
  exit 1
fi

WEBSITE_ID="$(printf '%s' "$body" | python3 -c "
import json, sys
data = json.loads(sys.stdin.read())
print(data.get('id') or data.get('websiteId') or '', end='')
")"

if [ -z "$WEBSITE_ID" ]; then
  echo "Unexpected create response:" >&2
  echo "$body" >&2
  exit 1
fi

echo ""
echo "Website created successfully."
echo ""
echo "Add to ${ENV_FILE}:"
echo "  NEXT_PUBLIC_UMAMI_WEBSITE_ID=${WEBSITE_ID}"
echo "  UMAMI_USERNAME=${UMAMI_USER}"
echo "  UMAMI_PASSWORD=<your password>"
echo "  NEXT_PUBLIC_UMAMI_URL=https://${DOMAIN:-${WEBSITE_DOMAIN}}/umami"
echo "  UMAMI_API_URL=http://umami:3000/umami"
echo ""
echo "Then rebuild web:"
echo "  docker compose -f docker-compose.prod.yml --env-file ${ENV_FILE} up -d --build web"
