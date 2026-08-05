-- Session idle tracking for inactivity logout
ALTER TABLE "sessions" ADD COLUMN IF NOT EXISTS "last_seen_at" timestamptz DEFAULT now() NOT NULL;

CREATE INDEX IF NOT EXISTS "sessions_last_seen_at_idx" ON "sessions" ("last_seen_at");
