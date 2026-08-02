-- User theme preference (light | dark)

ALTER TABLE "users"
  ADD COLUMN IF NOT EXISTS "theme" varchar(10) DEFAULT 'light' NOT NULL;
