#!/bin/sh
set -eu

echo "[web] applying database migrations (if any)…"
if [ -f /app/scripts/migrate-postgres.mjs ]; then
  # Non-fatal: app may still boot for health checks; login needs schema in sync.
  node /app/scripts/migrate-postgres.mjs || echo "[web] migrate warning — check DATABASE_URL / logs"
else
  echo "[web] no migrate script present — skip"
fi

echo "[web] starting Next.js"
exec node server.js
