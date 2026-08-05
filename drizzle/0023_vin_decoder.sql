-- VIN decoder: extra vehicle fields + lookup audit log
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "manufacturer" varchar(120);
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "cylinders" integer;
ALTER TABLE "vehicles" ADD COLUMN IF NOT EXISTS "drive_type" varchar(40);

CREATE TABLE IF NOT EXISTS "vin_decode_logs" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vin" varchar(17) NOT NULL,
  "provider" varchar(40) NOT NULL DEFAULT 'nhtsa',
  "user_id" uuid REFERENCES "users"("id") ON DELETE set null,
  "success" boolean NOT NULL DEFAULT false,
  "error_code" varchar(64),
  "make" varchar(80),
  "model" varchar(80),
  "year" integer,
  "ip" varchar(64),
  "duration_ms" integer,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "vin_decode_logs_created_at_idx"
  ON "vin_decode_logs" ("created_at");
CREATE INDEX IF NOT EXISTS "vin_decode_logs_vin_idx"
  ON "vin_decode_logs" ("vin");
CREATE INDEX IF NOT EXISTS "vin_decode_logs_user_id_idx"
  ON "vin_decode_logs" ("user_id");
CREATE INDEX IF NOT EXISTS "vin_decode_logs_success_idx"
  ON "vin_decode_logs" ("success");
