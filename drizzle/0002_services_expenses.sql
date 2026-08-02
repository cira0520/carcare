CREATE TABLE IF NOT EXISTS "service_records" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "served_at" date NOT NULL,
  "odometer_km" integer,
  "type" varchar(40) DEFAULT 'general' NOT NULL,
  "title" varchar(160) NOT NULL,
  "notes" text,
  "workshop" varchar(160),
  "cost_total" numeric(12, 2),
  "currency" varchar(3) DEFAULT 'EUR' NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "service_records_vehicle_id_idx" ON "service_records" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "service_records_vehicle_date_idx" ON "service_records" ("vehicle_id", "served_at");

CREATE TABLE IF NOT EXISTS "expenses" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "spent_at" date NOT NULL,
  "category" varchar(40) DEFAULT 'other' NOT NULL,
  "amount" numeric(12, 2) NOT NULL,
  "currency" varchar(3) DEFAULT 'EUR' NOT NULL,
  "note" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "expenses_vehicle_id_idx" ON "expenses" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "expenses_vehicle_date_idx" ON "expenses" ("vehicle_id", "spent_at");
