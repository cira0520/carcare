-- Vehicle passport public share token

ALTER TABLE "vehicles"
  ADD COLUMN IF NOT EXISTS "passport_token" varchar(40);

ALTER TABLE "vehicles"
  ADD COLUMN IF NOT EXISTS "passport_enabled" boolean DEFAULT false NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "vehicles_passport_token_uidx"
  ON "vehicles" ("passport_token");
