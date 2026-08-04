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
UMAMI_USER="$(env_get "$ENV_FILE" UMAMI_USERNAME)"
UMAMI_PASS="$(env_get "$ENV_FILE" UMAMI_PASSWORD)"
UMAMI_USER="${UMAMI_USER:-admin}"
UMAMI_PASS="${UMAMI_PASS:-umami}"

split_body_status() {
  body="$(printf '%s' "$1" | sed '$d')"
  status="$(printf '%s' "$1" | tail -1)"
}

echo "=== Umami container ==="
$COMPOSE ps umami

echo ""
echo "=== APP_SECRET set? (must not be empty) ==="
$COMPOSE exec -T umami sh -c 'test -n "$APP_SECRET" && echo OK || echo MISSING'

echo ""
echo "=== Database migrate ==="
$COMPOSE exec -T umami sh -c 'cd /app && npx prisma migrate deploy' || true

echo ""
echo "=== Website table + migrations ==="
$COMPOSE exec -T postgres psql -U "$(env_get "$ENV_FILE" POSTGRES_USER)" -d umami -tc \
  "SELECT COUNT(*) AS migrations FROM _prisma_migrations WHERE finished_at IS NOT NULL;" 2>/dev/null \
  || echo "Could not query _prisma_migrations (DB umami missing?)"
$COMPOSE exec -T postgres psql -U "$(env_get "$ENV_FILE" POSTGRES_USER)" -d umami -tc \
  "SELECT to_regclass('public.website');" 2>/dev/null \
  || true

echo ""
echo "=== Schema check (website.share_id) ==="
$COMPOSE exec -T postgres psql -U "$(env_get "$ENV_FILE" POSTGRES_USER)" -d umami -tc \
  "SELECT column_name FROM information_schema.columns
   WHERE table_name = 'website' AND column_name IN ('share_id','team_id','created_by')
   ORDER BY 1;" 2>/dev/null \
  || echo "Could not inspect website columns"
if ! $COMPOSE exec -T postgres psql -U "$(env_get "$ENV_FILE" POSTGRES_USER)" -d umami -tc \
  "SELECT 1 FROM information_schema.columns WHERE table_name='website' AND column_name='share_id';" 2>/dev/null | grep -q 1; then
  echo "MISSING share_id — run: ./scripts/repair-umami-db.sh ${ENV_FILE}"
fi

echo ""
echo "=== Wait for Umami ==="
chmod +x "$ROOT/scripts/umami-wait.sh"
"$ROOT/scripts/umami-wait.sh" "$ENV_FILE" 12 || true

echo ""
echo "=== API heartbeat (internal) ==="
$COMPOSE exec -T umami curl -fsS http://127.0.0.1:3000/umami/api/heartbeat || echo FAIL

echo ""
echo "=== Login + create website (internal API — bypasses Caddy/Cloudflare) ==="
login_payload="$(printf '{"username":"%s","password":"%s"}' "$UMAMI_USER" "$UMAMI_PASS")"
login_raw="$($COMPOSE exec -T umami curl -sS -w '\n%{http_code}' -X POST \
  http://127.0.0.1:3000/umami/api/auth/login \
  -H 'Content-Type: application/json' \
  -d "$login_payload" 2>/dev/null || echo -e '\n000')"
split_body_status "$login_raw"
echo "Login HTTP: ${status}"
if [ -n "$body" ]; then
  echo "Login body: $(printf '%.200s' "$body")"
else
  echo "Login body: (empty)"
fi

if [ "$status" = "200" ] && [ -n "$body" ]; then
  TOKEN="$(printf '%s' "$body" | python3 -c "import json,sys; print(json.loads(sys.stdin.read()).get('token',''))" 2>/dev/null || true)"
  if [ -n "$TOKEN" ]; then
    probe_payload='{"name":"Doctor Probe","domain":"doctor-probe.example"}'
    create_raw="$($COMPOSE exec -T umami curl -sS -w '\n%{http_code}' -X POST \
      http://127.0.0.1:3000/umami/api/websites \
      -H 'Content-Type: application/json' \
      -H "Authorization: Bearer $TOKEN" \
      -d "$probe_payload" 2>/dev/null || echo -e '\n000')"
    split_body_status "$create_raw"
    echo "Create website HTTP: ${status}"
    if [ -n "$body" ]; then
      echo "Create body: $(printf '%.300s' "$body")"
    else
      echo "Create body: (empty) — this matches the UI error"
      echo "Check Umami logs below for Prisma/DB errors."
    fi
  fi
else
  echo "Skipping create test — fix login first (set UMAMI_USERNAME / UMAMI_PASSWORD in env)."
fi

echo ""
echo "=== Client basePath baked into build? ==="
$COMPOSE exec -T umami sh -c 'grep -r "basePath" /app/.next/static/chunks/*.js 2>/dev/null | head -1 | grep -q "/umami" && echo OK: /umami found in client bundle || echo WARN: /umami not found — rebuild umami image' \
  || echo "Could not inspect client bundle"

echo ""
echo "=== Recent logs (errors) ==="
$COMPOSE logs umami --tail 50 2>&1 | tail -50

if [ -n "$DOMAIN" ]; then
  echo ""
  echo "=== Public heartbeat ==="
  curl -fsS "https://${DOMAIN}/umami/api/heartbeat" || echo FAIL

  echo ""
  echo "=== Public POST /websites without auth (expect 401 JSON) ==="
  pub_raw="$(curl -sS -w '\n%{http_code}' -X POST "https://${DOMAIN}/umami/api/websites" \
    -H 'Content-Type: application/json' \
    -d '{"name":"x","domain":"x.com"}' 2>/dev/null || echo -e '\n000')"
  split_body_status "$pub_raw"
  echo "Public HTTP: ${status}"
  if [ -n "$body" ]; then
    echo "Public body: $(printf '%.120s' "$body")"
  else
    echo "Public body: (empty) — Cloudflare or Caddy may be stripping responses"
  fi
fi

echo ""
echo "Done."
echo ""
echo "If internal create works but UI fails:"
echo "  1) Log out of Umami, log in again"
echo "  2) Hard-refresh the browser (Ctrl+Shift+R)"
echo "  3) Or run: ./scripts/create-umami-website.sh ${ENV_FILE}"
echo ""
echo "If internal create also fails:"
echo "  docker compose ... logs umami --tail 100"
echo "  ./scripts/ensure-umami-db.sh ${ENV_FILE}"
