-- Vehicles module
CREATE TABLE IF NOT EXISTS "vehicles" (
  "id" uuid PRIMARY KEY NOT NULL,
  "user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE cascade,
  "make" varchar(80) NOT NULL,
  "model" varchar(80) NOT NULL,
  "year" integer NOT NULL,
  "engine" varchar(120),
  "fuel" varchar(32) DEFAULT 'petrol' NOT NULL,
  "transmission" varchar(32) DEFAULT 'manual' NOT NULL,
  "power_hp" integer,
  "vin" varchar(32),
  "current_km" integer DEFAULT 0 NOT NULL,
  "photo_url" text,
  "archived_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "vehicles_user_id_idx" ON "vehicles" ("user_id");
CREATE INDEX IF NOT EXISTS "vehicles_user_active_idx" ON "vehicles" ("user_id", "archived_at");
