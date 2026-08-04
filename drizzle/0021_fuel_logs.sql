CREATE TABLE IF NOT EXISTS "fuel_logs" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "filled_at" date NOT NULL,
  "odometer_km" integer NOT NULL,
  "liters" numeric(8, 2) NOT NULL,
  "price_per_liter" numeric(8, 3),
  "total_cost" numeric(12, 2) NOT NULL,
  "currency" varchar(3) DEFAULT 'EUR' NOT NULL,
  "fuel_type" varchar(24) DEFAULT 'diesel' NOT NULL,
  "is_full_tank" boolean DEFAULT true NOT NULL,
  "missed_fill_up" boolean DEFAULT false NOT NULL,
  "station" varchar(120),
  "note" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "fuel_logs_vehicle_id_idx" ON "fuel_logs" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "fuel_logs_vehicle_odo_idx" ON "fuel_logs" ("vehicle_id", "odometer_km");
CREATE INDEX IF NOT EXISTS "fuel_logs_vehicle_date_idx" ON "fuel_logs" ("vehicle_id", "filled_at");
