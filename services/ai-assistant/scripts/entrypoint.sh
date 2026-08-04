#!/bin/sh
set -e
echo "AI Assistant: waiting for database..."
npx prisma db push --skip-generate
if [ "${AI_SEED_ON_BOOT:-true}" = "true" ]; then
  echo "Seeding demo automotive rows..."
  npx tsx prisma/seed.ts || echo "Seed skipped/failed (non-fatal)"
fi
if [ "${AI_IMPORT_KB_ON_BOOT:-false}" = "true" ]; then
  echo "Importing full knowledge base packs..."
  npx tsx scripts/import-knowledge-base.ts --stub-llm || echo "KB import skipped/failed (non-fatal)"
fi
if [ "${AI_EMBED_KB_ON_BOOT:-false}" = "true" ]; then
  echo "Embedding knowledge base for RAG..."
  npx tsx scripts/import-knowledge-base.ts --embed || echo "KB embed skipped/failed (non-fatal)"
fi
exec node dist/main.js
