/**
 * Centralized Vehicle Truth Engine confidence rules.
 * Do not scatter magic numbers — import from here.
 *
 * Source ≠ verification status.
 * AI estimates must never be treated as verified facts.
 */

import type {
  TruthSource,
  TruthVerificationStatus,
} from "@/lib/db/constants/truth-engine";

/** Source priority (higher = preferred when choosing trusted current value). */
export const SOURCE_PRIORITY: Record<TruthSource, number> = {
  OBD: 100,
  WORKSHOP: 90,
  DOCUMENT: 85,
  VIN_REPORT: 80,
  VIN_API: 75,
  IMPORT: 55,
  USER: 40,
  SYSTEM: 35,
  ADMIN: 70,
  AI: 10,
};

/** Base confidence ranges by evidence class (documented scoring). */
export const CONFIDENCE_RULES = {
  USER_REPORTED: { min: 30, max: 50, base: 40 },
  WORKSHOP_RECORD: { min: 70, max: 85, base: 78 },
  DOCUMENTED_WORKSHOP_RECORD: { min: 85, max: 95, base: 90 },
  OBD: { min: 90, max: 98, base: 94 },
  TRUSTED_API: { min: 85, max: 98, base: 90 },
  DOCUMENT_ONLY: { min: 60, max: 80, base: 70 },
  MULTIPLE_INDEPENDENT_SOURCES: { min: 95, max: 100, base: 97 },
  /** AI never enters the verified confidence band. */
  AI_ESTIMATE: { min: 0, max: 25, base: 15, verified: false as const },
  SYSTEM_DERIVED: { min: 40, max: 60, base: 50 },
} as const;

export type ConfidenceBand = keyof typeof CONFIDENCE_RULES;

/** Map legacy service verification → truth source / status. */
export function mapServiceVerification(status: string): {
  source: TruthSource;
  verificationStatus: TruthVerificationStatus;
  band: ConfidenceBand;
  hasDocumentBoost: boolean;
} {
  switch (status) {
    case "workshop_confirmed":
      return {
        source: "WORKSHOP",
        verificationStatus: "VERIFIED",
        band: "WORKSHOP_RECORD",
        hasDocumentBoost: false,
      };
    case "receipt":
      return {
        source: "DOCUMENT",
        verificationStatus: "SUPPORTED",
        band: "DOCUMENT_ONLY",
        hasDocumentBoost: true,
      };
    case "owner":
      return {
        source: "USER",
        verificationStatus: "USER_REPORTED",
        band: "USER_REPORTED",
        hasDocumentBoost: false,
      };
    default:
      return {
        source: "USER",
        verificationStatus: "UNVERIFIED",
        band: "USER_REPORTED",
        hasDocumentBoost: false,
      };
  }
}

export function confidenceForSource(
  source: TruthSource,
  opts?: { hasDocument?: boolean; independentSourceCount?: number },
): {
  confidence: number;
  verificationStatus: TruthVerificationStatus;
  band: ConfidenceBand;
  isEstimated: boolean;
} {
  if (source === "AI") {
    const rule = CONFIDENCE_RULES.AI_ESTIMATE;
    return {
      confidence: rule.base,
      verificationStatus: "ESTIMATED",
      band: "AI_ESTIMATE",
      isEstimated: true,
    };
  }

  let band: ConfidenceBand = "USER_REPORTED";
  let verificationStatus: TruthVerificationStatus = "USER_REPORTED";

  if (source === "OBD") {
    band = "OBD";
    verificationStatus = "VERIFIED";
  } else if (source === "WORKSHOP") {
    band = opts?.hasDocument
      ? "DOCUMENTED_WORKSHOP_RECORD"
      : "WORKSHOP_RECORD";
    verificationStatus = "VERIFIED";
  } else if (
    source === "VIN_API" ||
    source === "VIN_REPORT" ||
    source === "IMPORT"
  ) {
    band = "TRUSTED_API";
    verificationStatus = "SUPPORTED";
  } else if (source === "DOCUMENT") {
    band = "DOCUMENT_ONLY";
    verificationStatus = "SUPPORTED";
  } else if (source === "SYSTEM") {
    band = "SYSTEM_DERIVED";
    verificationStatus = "SUPPORTED";
  } else if (source === "ADMIN") {
    band = "WORKSHOP_RECORD";
    verificationStatus = "VERIFIED";
  }

  const independent = opts?.independentSourceCount ?? 1;
  if (independent >= 3) {
    band = "MULTIPLE_INDEPENDENT_SOURCES";
    verificationStatus = "VERIFIED";
  }

  const rule = CONFIDENCE_RULES[band];
  let confidence: number = rule.base;
  if (independent === 2) {
    confidence = Math.min(rule.max, confidence + 5);
  }
  if (independent >= 3) {
    confidence = CONFIDENCE_RULES.MULTIPLE_INDEPENDENT_SOURCES.base;
  }
  if (opts?.hasDocument && band === "WORKSHOP_RECORD") {
    confidence = CONFIDENCE_RULES.DOCUMENTED_WORKSHOP_RECORD.base;
  }

  return {
    confidence: clamp(confidence, rule.min, rule.max === 100 ? 100 : rule.max),
    verificationStatus,
    band,
    isEstimated: false,
  };
}

export function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function confidenceLabel(confidence: number): "high" | "medium" | "low" {
  if (confidence >= 80) return "high";
  if (confidence >= 50) return "medium";
  return "low";
}

/** Mileage consistency tolerance (km) for multi-source confirmation. */
export const MILEAGE_CONFIRMATION_TOLERANCE_KM = 500;

/** Small reverse readings within multi-source confirmation window are noise, not decreases. */
export const MILEAGE_DECREASE_TOLERANCE_KM = 50;

/** Jump threshold: more than this km/year average flags review (not fraud). */
export const MILEAGE_SUSPICIOUS_JUMP_KM_PER_YEAR = 80_000;

/** Gap without mileage observation (days) → missing period note. */
export const MILEAGE_GAP_DAYS = 540;
