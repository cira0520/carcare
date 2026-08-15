-- Vehicle Truth Engine: provenance, evidence, claims, conflicts, audit, integrity cache.
-- Non-destructive: adds tables/columns only. Does not delete or rewrite existing rows.

-- Service record integrity anchors (tamper detection — not legal immutability)
ALTER TABLE "service_records"
  ADD COLUMN IF NOT EXISTS "content_hash" varchar(64);

ALTER TABLE "service_records"
  ADD COLUMN IF NOT EXISTS "locked_at" timestamptz;

CREATE INDEX IF NOT EXISTS "service_records_verification_idx"
  ON "service_records" ("vehicle_id", "verification_status");

CREATE TABLE IF NOT EXISTS "vehicle_evidence" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "type" varchar(40) NOT NULL DEFAULT 'OTHER',
  "source" varchar(32) NOT NULL DEFAULT 'USER',
  "title" varchar(200) NOT NULL,
  "description" text,
  "document_id" uuid REFERENCES "vehicle_documents"("id") ON DELETE SET NULL,
  "service_record_id" uuid REFERENCES "service_records"("id") ON DELETE SET NULL,
  "external_reference" varchar(255),
  "content_hash" varchar(64),
  "created_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "metadata" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "vehicle_evidence_vehicle_id_idx"
  ON "vehicle_evidence" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "vehicle_evidence_service_idx"
  ON "vehicle_evidence" ("service_record_id");
CREATE INDEX IF NOT EXISTS "vehicle_evidence_document_idx"
  ON "vehicle_evidence" ("document_id");
CREATE INDEX IF NOT EXISTS "vehicle_evidence_source_idx"
  ON "vehicle_evidence" ("vehicle_id", "source");

CREATE TABLE IF NOT EXISTS "vehicle_claims" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "type" varchar(40) NOT NULL,
  "value_numeric" numeric(14, 2),
  "value_text" text,
  "unit" varchar(24),
  "claim_date" date,
  "source" varchar(32) NOT NULL DEFAULT 'USER',
  "verification_status" varchar(32) NOT NULL DEFAULT 'USER_REPORTED',
  "confidence" integer,
  "evidence_id" uuid REFERENCES "vehicle_evidence"("id") ON DELETE SET NULL,
  "service_record_id" uuid REFERENCES "service_records"("id") ON DELETE SET NULL,
  "external_key" varchar(120),
  "is_trusted_current" boolean NOT NULL DEFAULT false,
  "created_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "metadata" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "vehicle_claims_vehicle_id_idx"
  ON "vehicle_claims" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "vehicle_claims_vehicle_type_idx"
  ON "vehicle_claims" ("vehicle_id", "type");
CREATE INDEX IF NOT EXISTS "vehicle_claims_date_idx"
  ON "vehicle_claims" ("vehicle_id", "claim_date");
CREATE INDEX IF NOT EXISTS "vehicle_claims_source_idx"
  ON "vehicle_claims" ("vehicle_id", "source");
CREATE INDEX IF NOT EXISTS "vehicle_claims_status_idx"
  ON "vehicle_claims" ("vehicle_id", "verification_status");
CREATE UNIQUE INDEX IF NOT EXISTS "vehicle_claims_external_key_uidx"
  ON "vehicle_claims" ("vehicle_id", "external_key");

CREATE TABLE IF NOT EXISTS "vehicle_conflicts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "type" varchar(40) NOT NULL,
  "severity" varchar(16) NOT NULL DEFAULT 'medium',
  "title" varchar(200) NOT NULL,
  "description" text NOT NULL,
  "claim_a_id" uuid REFERENCES "vehicle_claims"("id") ON DELETE SET NULL,
  "claim_b_id" uuid REFERENCES "vehicle_claims"("id") ON DELETE SET NULL,
  "resolution" varchar(24) NOT NULL DEFAULT 'open',
  "resolution_note" text,
  "resolved_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "resolved_at" timestamptz,
  "fingerprint" varchar(64) NOT NULL,
  "metadata" jsonb,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "vehicle_conflicts_vehicle_id_idx"
  ON "vehicle_conflicts" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "vehicle_conflicts_resolution_idx"
  ON "vehicle_conflicts" ("vehicle_id", "resolution");
CREATE UNIQUE INDEX IF NOT EXISTS "vehicle_conflicts_fingerprint_uidx"
  ON "vehicle_conflicts" ("vehicle_id", "fingerprint");

CREATE TABLE IF NOT EXISTS "truth_audit_events" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "event_type" varchar(40) NOT NULL,
  "entity_type" varchar(40) NOT NULL,
  "entity_id" uuid,
  "actor_user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "previous_value" jsonb,
  "new_value" jsonb,
  "reason" text,
  "content_hash" varchar(64),
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "truth_audit_vehicle_id_idx"
  ON "truth_audit_events" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "truth_audit_entity_idx"
  ON "truth_audit_events" ("entity_type", "entity_id");
CREATE INDEX IF NOT EXISTS "truth_audit_created_idx"
  ON "truth_audit_events" ("vehicle_id", "created_at");

CREATE TABLE IF NOT EXISTS "vehicle_integrity_scores" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "total_score" integer NOT NULL DEFAULT 0,
  "mileage_score" integer NOT NULL DEFAULT 0,
  "service_evidence_score" integer NOT NULL DEFAULT 0,
  "documentation_score" integer NOT NULL DEFAULT 0,
  "source_diversity_score" integer NOT NULL DEFAULT 0,
  "timeline_score" integer NOT NULL DEFAULT 0,
  "consistency_score" integer NOT NULL DEFAULT 0,
  "workshop_score" integer NOT NULL DEFAULT 0,
  "vin_score" integer NOT NULL DEFAULT 0,
  "dtc_completeness_score" integer NOT NULL DEFAULT 0,
  "level" varchar(24) NOT NULL DEFAULT 'insufficient',
  "reasons_json" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "components_json" jsonb,
  "computed_at" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "vehicle_integrity_scores_vehicle_uidx"
  ON "vehicle_integrity_scores" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "vehicle_integrity_scores_total_idx"
  ON "vehicle_integrity_scores" ("total_score");

CREATE TABLE IF NOT EXISTS "truth_correction_requests" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "entity_type" varchar(40) NOT NULL,
  "entity_id" uuid NOT NULL,
  "field_name" varchar(64),
  "previous_value" jsonb,
  "proposed_value" jsonb,
  "reason" text NOT NULL,
  "evidence_id" uuid REFERENCES "vehicle_evidence"("id") ON DELETE SET NULL,
  "status" varchar(24) NOT NULL DEFAULT 'pending',
  "requested_by" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "reviewed_by" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "reviewed_at" timestamptz,
  "review_note" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "truth_correction_vehicle_idx"
  ON "truth_correction_requests" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "truth_correction_status_idx"
  ON "truth_correction_requests" ("status");

CREATE TABLE IF NOT EXISTS "passport_transfers" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "vehicle_id" uuid NOT NULL REFERENCES "vehicles"("id") ON DELETE CASCADE,
  "from_user_id" uuid NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
  "to_user_id" uuid REFERENCES "users"("id") ON DELETE SET NULL,
  "transfer_token" varchar(48) NOT NULL,
  "status" varchar(24) NOT NULL DEFAULT 'pending',
  "include_document_ids" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "expires_at" timestamptz NOT NULL,
  "accepted_at" timestamptz,
  "cancelled_at" timestamptz,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS "passport_transfers_token_uidx"
  ON "passport_transfers" ("transfer_token");
CREATE INDEX IF NOT EXISTS "passport_transfers_vehicle_idx"
  ON "passport_transfers" ("vehicle_id");
CREATE INDEX IF NOT EXISTS "passport_transfers_from_idx"
  ON "passport_transfers" ("from_user_id");
CREATE INDEX IF NOT EXISTS "passport_transfers_status_idx"
  ON "passport_transfers" ("status");
