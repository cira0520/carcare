import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  date,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";
import { users } from "./users";
import { serviceRecords } from "./service-records";
import { vehicleDocuments } from "./vehicle-documents";

export {
  TRUTH_SOURCES,
  TRUTH_VERIFICATION_STATUSES,
  EVIDENCE_TYPES,
  CLAIM_TYPES,
  CONFLICT_TYPES,
  CONFLICT_RESOLUTIONS,
  AUDIT_EVENT_TYPES,
  TRANSFER_STATUSES,
  type TruthSource,
  type TruthVerificationStatus,
  type EvidenceType,
  type ClaimType,
  type ConflictType,
  type ConflictResolution,
  type AuditEventType,
  type TransferStatus,
} from "@/lib/db/constants/truth-engine";

/** Supporting evidence for vehicle facts (links existing docs/services when possible). */
export const vehicleEvidence = pgTable(
  "vehicle_evidence",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull().default("OTHER"),
    source: varchar("source", { length: 32 }).notNull().default("USER"),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    documentId: uuid("document_id").references(() => vehicleDocuments.id, {
      onDelete: "set null",
    }),
    serviceRecordId: uuid("service_record_id").references(
      () => serviceRecords.id,
      { onDelete: "set null" },
    ),
    externalReference: varchar("external_reference", { length: 255 }),
    contentHash: varchar("content_hash", { length: 64 }),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("vehicle_evidence_vehicle_id_idx").on(t.vehicleId),
    index("vehicle_evidence_service_idx").on(t.serviceRecordId),
    index("vehicle_evidence_document_idx").on(t.documentId),
    index("vehicle_evidence_source_idx").on(t.vehicleId, t.source),
  ],
);

/**
 * Factual statements about a vehicle (mileage observations, services, etc.).
 * Existing service/fuel rows remain canonical; claims capture provenance.
 */
export const vehicleClaims = pgTable(
  "vehicle_claims",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(),
    valueNumeric: numeric("value_numeric", { precision: 14, scale: 2 }),
    valueText: text("value_text"),
    unit: varchar("unit", { length: 24 }),
    claimDate: date("claim_date"),
    source: varchar("source", { length: 32 }).notNull().default("USER"),
    verificationStatus: varchar("verification_status", { length: 32 })
      .notNull()
      .default("USER_REPORTED"),
    confidence: integer("confidence"),
    evidenceId: uuid("evidence_id").references(() => vehicleEvidence.id, {
      onDelete: "set null",
    }),
    serviceRecordId: uuid("service_record_id").references(
      () => serviceRecords.id,
      { onDelete: "set null" },
    ),
    externalKey: varchar("external_key", { length: 120 }),
    isTrustedCurrent: boolean("is_trusted_current").notNull().default(false),
    createdBy: uuid("created_by").references(() => users.id, {
      onDelete: "set null",
    }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("vehicle_claims_vehicle_id_idx").on(t.vehicleId),
    index("vehicle_claims_vehicle_type_idx").on(t.vehicleId, t.type),
    index("vehicle_claims_date_idx").on(t.vehicleId, t.claimDate),
    index("vehicle_claims_source_idx").on(t.vehicleId, t.source),
    index("vehicle_claims_status_idx").on(t.vehicleId, t.verificationStatus),
    uniqueIndex("vehicle_claims_external_key_uidx").on(
      t.vehicleId,
      t.externalKey,
    ),
  ],
);

export const vehicleConflicts = pgTable(
  "vehicle_conflicts",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(),
    severity: varchar("severity", { length: 16 }).notNull().default("medium"),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    claimAId: uuid("claim_a_id").references(() => vehicleClaims.id, {
      onDelete: "set null",
    }),
    claimBId: uuid("claim_b_id").references(() => vehicleClaims.id, {
      onDelete: "set null",
    }),
    resolution: varchar("resolution", { length: 24 })
      .notNull()
      .default("open"),
    resolutionNote: text("resolution_note"),
    resolvedBy: uuid("resolved_by").references(() => users.id, {
      onDelete: "set null",
    }),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("vehicle_conflicts_vehicle_id_idx").on(t.vehicleId),
    index("vehicle_conflicts_resolution_idx").on(t.vehicleId, t.resolution),
    uniqueIndex("vehicle_conflicts_fingerprint_uidx").on(
      t.vehicleId,
      t.fingerprint,
    ),
  ],
);

/** Immutable-style audit trail for verified / locked records. */
export const truthAuditEvents = pgTable(
  "truth_audit_events",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    eventType: varchar("event_type", { length: 40 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }).notNull(),
    entityId: uuid("entity_id"),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    previousValue: jsonb("previous_value").$type<Record<string, unknown>>(),
    newValue: jsonb("new_value").$type<Record<string, unknown>>(),
    reason: text("reason"),
    contentHash: varchar("content_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("truth_audit_vehicle_id_idx").on(t.vehicleId),
    index("truth_audit_entity_idx").on(t.entityType, t.entityId),
    index("truth_audit_created_idx").on(t.vehicleId, t.createdAt),
  ],
);

/** Cached Vehicle Integrity Score (trustworthiness — not mechanical health). */
export const vehicleIntegrityScores = pgTable(
  "vehicle_integrity_scores",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    totalScore: integer("total_score").notNull().default(0),
    mileageScore: integer("mileage_score").notNull().default(0),
    serviceEvidenceScore: integer("service_evidence_score").notNull().default(0),
    documentationScore: integer("documentation_score").notNull().default(0),
    sourceDiversityScore: integer("source_diversity_score")
      .notNull()
      .default(0),
    timelineScore: integer("timeline_score").notNull().default(0),
    consistencyScore: integer("consistency_score").notNull().default(0),
    workshopScore: integer("workshop_score").notNull().default(0),
    vinScore: integer("vin_score").notNull().default(0),
    dtcCompletenessScore: integer("dtc_completeness_score")
      .notNull()
      .default(0),
    level: varchar("level", { length: 24 }).notNull().default("insufficient"),
    reasonsJson: jsonb("reasons_json")
      .$type<
        Array<{
          type: "plus" | "minus" | "neutral";
          code: string;
          text: string;
          weight?: number;
        }>
      >()
      .notNull()
      .default([]),
    componentsJson: jsonb("components_json").$type<Record<string, number>>(),
    computedAt: timestamp("computed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("vehicle_integrity_scores_vehicle_uidx").on(t.vehicleId),
    index("vehicle_integrity_scores_total_idx").on(t.totalScore),
  ],
);

/** Correction requests for locked / verified historical records. */
export const truthCorrectionRequests = pgTable(
  "truth_correction_requests",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    entityType: varchar("entity_type", { length: 40 }).notNull(),
    entityId: uuid("entity_id").notNull(),
    fieldName: varchar("field_name", { length: 64 }),
    previousValue: jsonb("previous_value").$type<Record<string, unknown>>(),
    proposedValue: jsonb("proposed_value").$type<Record<string, unknown>>(),
    reason: text("reason").notNull(),
    evidenceId: uuid("evidence_id").references(() => vehicleEvidence.id, {
      onDelete: "set null",
    }),
    status: varchar("status", { length: 24 }).notNull().default("pending"),
    requestedBy: uuid("requested_by")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    reviewedBy: uuid("reviewed_by").references(() => users.id, {
      onDelete: "set null",
    }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewNote: text("review_note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("truth_correction_vehicle_idx").on(t.vehicleId),
    index("truth_correction_status_idx").on(t.status),
  ],
);

/**
 * Passport ownership transfer — vehicle history stays on the vehicle;
 * previous owner PII never transfers.
 */
export const passportTransfers = pgTable(
  "passport_transfers",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    fromUserId: uuid("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: uuid("to_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    transferToken: varchar("transfer_token", { length: 48 }).notNull(),
    status: varchar("status", { length: 24 }).notNull().default("pending"),
    includeDocumentIds: jsonb("include_document_ids")
      .$type<string[]>()
      .notNull()
      .default([]),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("passport_transfers_token_uidx").on(t.transferToken),
    index("passport_transfers_vehicle_idx").on(t.vehicleId),
    index("passport_transfers_from_idx").on(t.fromUserId),
    index("passport_transfers_status_idx").on(t.status),
  ],
);

export type VehicleEvidence = typeof vehicleEvidence.$inferSelect;
export type VehicleClaim = typeof vehicleClaims.$inferSelect;
export type VehicleConflict = typeof vehicleConflicts.$inferSelect;
export type TruthAuditEvent = typeof truthAuditEvents.$inferSelect;
export type VehicleIntegrityScoreRow =
  typeof vehicleIntegrityScores.$inferSelect;
export type TruthCorrectionRequest =
  typeof truthCorrectionRequests.$inferSelect;
export type PassportTransfer = typeof passportTransfers.$inferSelect;
