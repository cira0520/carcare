#!/usr/bin/env bash
# HTTP smoke against a running CarCare instance (local or VPS).
# Usage:
#   BASE_URL=https://carcaredigital.com ./scripts/smoke-http.sh
#   BASE_URL=http://127.0.0.1:3000 ./scripts/smoke-http.sh
set -euo pipefail

BASE_URL="${BASE_URL:-http://127.0.0.1:3000}"
BASE_URL="${BASE_URL%/}"
LOCALE="${LOCALE:-en}"
FAIL=0

check() {
  local name="$1"
  local url="$2"
  local expect="${3:-200}"
  local code
  code=$(curl -sS -o /tmp/cc-smoke-body -w "%{http_code}" -L --max-time 25 "$url" || echo "000")
  if [[ "$code" == "$expect" ]] || [[ "$expect" == "*" ]]; then
    echo "OK  $code  $name"
  else
    echo "FAIL $code (want $expect)  $name  → $url"
    FAIL=1
  fi
}

echo "== CarCare HTTP smoke =="
echo "BASE_URL=$BASE_URL LOCALE=$LOCALE"
echo

check "health" "$BASE_URL/api/health" 200
check "health ready" "$BASE_URL/api/health?ready=1" "*"
check "api v1 root" "$BASE_URL/api/v1" 200
check "landing" "$BASE_URL/$LOCALE" 200
check "login" "$BASE_URL/$LOCALE/login" 200
check "register" "$BASE_URL/$LOCALE/register" 200
check "demo" "$BASE_URL/$LOCALE/demo" 200
check "app guard → login" "$BASE_URL/$LOCALE/app" "*"
check "pricing anchor home" "$BASE_URL/$LOCALE" 200
check "bad passport" "$BASE_URL/$LOCALE/p/not-a-real-token" 404

# Auth API negative
code=$(curl -sS -o /tmp/cc-smoke-body -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"nobody@example.com","password":"wrong"}' \
  --max-time 25 "$BASE_URL/api/v1/auth/login" || echo "000")
if [[ "$code" == "401" ]]; then
  echo "OK  $code  api login reject"
else
  echo "FAIL $code (want 401)  api login reject"
  FAIL=1
fi

echo
if [[ "$FAIL" -eq 0 ]]; then
  echo "All HTTP smoke checks passed."
  exit 0
fi
echo "Some checks failed."
exit 1
