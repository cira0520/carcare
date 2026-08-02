-- Vehicle faults & DTC codes for AI Auto Assistant

CREATE TABLE IF NOT EXISTS "vehicle_faults" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "kind" varchar(20) NOT NULL DEFAULT 'fault',
  "code" varchar(32),
  "title" varchar(160) NOT NULL,
  "description" text,
  "status" varchar(20) NOT NULL DEFAULT 'active',
  "severity" varchar(20),
  "detected_at" date,
  "resolved_at" date,
  "note" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "vehicle_faults_vehicle_id_idx"
  ON "vehicle_faults" ("vehicle_id");

CREATE INDEX IF NOT EXISTS "vehicle_faults_vehicle_status_idx"
  ON "vehicle_faults" ("vehicle_id", "status");
