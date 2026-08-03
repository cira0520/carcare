#!/bin/sh
set -e
echo "AI Assistant: waiting for database..."
npx prisma db push --skip-generate
if [ "${AI_SEED_ON_BOOT:-true}" = "true" ]; then
  echo "Seeding automotive knowledge (idempotent-ish)..."
  npx tsx prisma/seed.ts || echo "Seed skipped/failed (non-fatal)"
fi
exec node dist/main.js
