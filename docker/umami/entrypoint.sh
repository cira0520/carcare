#!/bin/sh
# Ensure DB is migrated before Umami starts (idempotent).
set -eu
cd /app
if [ "${SKIP_DB_CHECK:-}" != "1" ]; then
  echo "==> Umami: applying database migrations..."
  npx prisma migrate deploy
fi
exec pnpm start-docker
