-- Manual / crypto membership: time-boxed Premium/Pro that auto-reverts to free.
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "plan_expires_at" timestamp with time zone;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "plan_source" varchar(20);
-- plan_source: free | manual | stripe (null treated as legacy)
