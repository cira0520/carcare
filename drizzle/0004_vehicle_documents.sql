CREATE TABLE IF NOT EXISTS "vehicle_documents" (
  "id" uuid PRIMARY KEY NOT NULL,
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE cascade,
  "type" varchar(40) NOT NULL,
  "title" varchar(160),
  "url" text NOT NULL,
  "file_name" varchar(255),
  "mime" varchar(120) NOT NULL,
  "size_bytes" integer,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "vehicle_documents_vehicle_id_idx"
  ON "vehicle_documents" ("vehicle_id");

CREATE INDEX IF NOT EXISTS "vehicle_documents_vehicle_type_idx"
  ON "vehicle_documents" ("vehicle_id", "type");
