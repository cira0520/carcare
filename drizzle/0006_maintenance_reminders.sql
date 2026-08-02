-- Maintenance reminders (date and/or mileage based)

CREATE TABLE IF NOT EXISTS "maintenance_reminders" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "type" varchar(40) NOT NULL,
  "title" varchar(160),
  "trigger_mode" varchar(20) DEFAULT 'date' NOT NULL,
  "due_date" date,
  "due_km" integer,
  "notify_days_before" integer DEFAULT 14 NOT NULL,
  "notify_km_before" integer DEFAULT 500 NOT NULL,
  "email_enabled" boolean DEFAULT true NOT NULL,
  "last_email_sent_at" timestamptz,
  "status" varchar(20) DEFAULT 'active' NOT NULL,
  "completed_at" timestamptz,
  "note" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "maintenance_reminders_vehicle_id_idx"
  ON "maintenance_reminders" ("vehicle_id");

CREATE INDEX IF NOT EXISTS "maintenance_reminders_status_idx"
  ON "maintenance_reminders" ("status");

CREATE INDEX IF NOT EXISTS "maintenance_reminders_due_date_idx"
  ON "maintenance_reminders" ("due_date");
