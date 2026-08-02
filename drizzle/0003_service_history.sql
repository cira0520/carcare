-- Service history: parts + attachments; ensure updated_at on service_records
ALTER TABLE "service_records"
  ADD COLUMN IF NOT EXISTS "updated_at" timestamptz DEFAULT now() NOT NULL;

CREATE TABLE IF NOT EXISTS "service_parts" (
  "id" uuid PRIMARY KEY NOT NULL,
  "service_record_id" uuid NOT NULL REFERENCES "service_records"("id") ON DELETE cascade,
  "name" varchar(160) NOT NULL,
  "part_number" varchar(80),
  "quantity" numeric(10, 2) DEFAULT '1' NOT NULL,
  "unit_cost" numeric(12, 2)
);

CREATE INDEX IF NOT EXISTS "service_parts_service_id_idx"
  ON "service_parts" ("service_record_id");

CREATE TABLE IF NOT EXISTS "service_attachments" (
  "id" uuid PRIMARY KEY NOT NULL,
  "service_record_id" uuid NOT NULL REFERENCES "service_records"("id") ON DELETE cascade,
  "kind" varchar(16) NOT NULL,
  "url" text NOT NULL,
  "file_name" varchar(255),
  "mime" varchar(120),
  "size_bytes" integer,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "service_attachments_service_id_idx"
  ON "service_attachments" ("service_record_id");
