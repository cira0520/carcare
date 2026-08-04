CREATE TABLE IF NOT EXISTS "vehicle_link_requests" (
  "id" uuid PRIMARY KEY NOT NULL,
  "workshop_id" uuid NOT NULL REFERENCES "workshops"("id") ON DELETE cascade,
  "workshop_vehicle_id" uuid NOT NULL REFERENCES "workshop_vehicles"("id") ON DELETE cascade,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "status" varchar(16) DEFAULT 'pending' NOT NULL,
  "responded_at" timestamptz,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "vehicle_link_requests_vehicle_idx" ON "vehicle_link_requests" ("vehicle_id", "status");
CREATE INDEX IF NOT EXISTS "vehicle_link_requests_workshop_idx" ON "vehicle_link_requests" ("workshop_id", "status");
CREATE UNIQUE INDEX IF NOT EXISTS "vehicle_link_requests_pair_uidx" ON "vehicle_link_requests" ("workshop_vehicle_id", "vehicle_id");

-- Workshop records published to an owner timeline are tracked so a record is
-- never duplicated if it is edited or the link is re-approved.
ALTER TABLE "workshop_service_records"
  ADD COLUMN IF NOT EXISTS "published_service_record_id" uuid;

CREATE INDEX IF NOT EXISTS "workshop_service_records_published_idx"
  ON "workshop_service_records" ("published_service_record_id");
