-- Vehicle body type (mobile.de Car category)

ALTER TABLE "vehicles"
  ADD COLUMN IF NOT EXISTS "body_type" varchar(40);
