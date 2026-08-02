-- Service record verification status (green / blue / yellow / gray)

ALTER TABLE "service_records"
  ADD COLUMN IF NOT EXISTS "verification_status" varchar(32) DEFAULT 'owner' NOT NULL;

ALTER TABLE "service_records"
  ADD COLUMN IF NOT EXISTS "verified_at" timestamptz;
