/** Client-safe Vehicle Truth Engine enums. */

export const TRUTH_SOURCES = [
  "USER",
  "WORKSHOP",
  "VIN_API",
  "VIN_REPORT",
  "OBD",
  "DOCUMENT",
  "IMPORT",
  "SYSTEM",
  "AI",
  "ADMIN",
] as const;
export type TruthSource = (typeof TRUTH_SOURCES)[number];

export const TRUTH_VERIFICATION_STATUSES = [
  "UNVERIFIED",
  "USER_REPORTED",
  "SUPPORTED",
  "VERIFIED",
  "CONFLICTED",
  "OUTDATED",
  "ESTIMATED",
] as const;
export type TruthVerificationStatus =
  (typeof TRUTH_VERIFICATION_STATUSES)[number];

export const EVIDENCE_TYPES = [
  "SERVICE_INVOICE",
  "SERVICE_RECORD",
  "WORKSHOP_CONFIRMATION",
  "VIN_REPORT",
  "VIN_LOOKUP",
  "OBD_READING",
  "REGISTRATION_DOCUMENT",
  "INSURANCE_DOCUMENT",
  "TECHNICAL_INSPECTION",
  "PART_INVOICE",
  "PHOTO",
  "USER_ENTRY",
  "API_RECORD",
  "OTHER",
] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];

export const CLAIM_TYPES = [
  "mileage",
  "service",
  "dtc",
  "registration",
  "ownership",
  "document",
  "other",
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

export const CONFLICT_TYPES = [
  "mileage_decrease",
  "mileage_jump",
  "duplicate_service",
  "impossible_date",
  "vin_mismatch",
  "service_inconsistency",
  "other",
] as const;
export type ConflictType = (typeof CONFLICT_TYPES)[number];

export const CONFLICT_RESOLUTIONS = [
  "open",
  "reviewed",
  "resolved",
  "ignored",
] as const;
export type ConflictResolution = (typeof CONFLICT_RESOLUTIONS)[number];

export const AUDIT_EVENT_TYPES = [
  "CREATED",
  "EVIDENCE_ATTACHED",
  "WORKSHOP_VERIFIED",
  "RECORD_LOCKED",
  "CORRECTION_REQUESTED",
  "CORRECTION_APPROVED",
  "CORRECTION_REJECTED",
  "HASH_COMPUTED",
  "HASH_MISMATCH",
  "STATUS_CHANGED",
  "TRANSFER_INITIATED",
  "TRANSFER_ACCEPTED",
  "TRANSFER_CANCELLED",
  "SHARE_ENABLED",
  "SHARE_REVOKED",
] as const;
export type AuditEventType = (typeof AUDIT_EVENT_TYPES)[number];

export const TRANSFER_STATUSES = [
  "pending",
  "accepted",
  "expired",
  "cancelled",
] as const;
export type TransferStatus = (typeof TRANSFER_STATUSES)[number];
