/** Client-safe service-record enums. */

export const SERVICE_TYPES = [
  "small_service",
  "major_service",
  "oil",
  "filters",
  "brakes",
  "tires",
  "repairs",
] as const;

export type ServiceType = (typeof SERVICE_TYPES)[number];

export const VERIFICATION_STATUSES = [
  "workshop_confirmed",
  "receipt",
  "owner",
  "unverified",
] as const;

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];
