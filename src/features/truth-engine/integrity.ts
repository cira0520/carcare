import { clamp } from "./rules";
import type { MileageIntegrityResult } from "./mileage";
import type { computeEvidenceScore } from "./evidence";

export type IntegrityReason = {
  type: "plus" | "minus" | "neutral";
  code: string;
  text: string;
  weight?: number;
};

export type IntegrityLevel =
  | "excellent"
  | "good"
  | "fair"
  | "low"
  | "insufficient";

export type VehicleIntegrityScore = {
  /** Vehicle Integrity — trustworthiness of history/data (NOT mechanical health). */
  totalScore: number;
  level: IntegrityLevel;
  components: {
    mileage: number;
    serviceEvidence: number;
    documentation: number;
    sourceDiversity: number;
    timeline: number;
    consistency: number;
    workshop: number;
    vin: number;
    dtcCompleteness: number;
  };
  reasons: IntegrityReason[];
  openConflicts: number;
  verifiedServiceCount: number;
  missingInfoCount: number;
};

export type IntegrityInput = {
  mileage: MileageIntegrityResult;
  services: Array<{
    verificationStatus: string;
    evidence: ReturnType<typeof computeEvidenceScore>;
    servedAt: string;
  }>;
  documentsCount: number;
  hasVin: boolean;
  faultCount: number;
  vehicleAgeYears: number;
  locale?: string;
};

function levelFor(score: number, hasData: boolean): IntegrityLevel {
  if (!hasData) return "insufficient";
  if (score >= 85) return "excellent";
  if (score >= 70) return "good";
  if (score >= 50) return "fair";
  return "low";
}

/**
 * Vehicle Integrity Score 0–100.
 * Measures how trustworthy and complete the vehicle history is.
 * Separate from Vehicle Health Score.
 */
export function computeVehicleIntegrityScore(
  input: IntegrityInput,
): VehicleIntegrityScore {
  const sr = input.locale === "sr";
  const reasons: IntegrityReason[] = [];
  const verified = input.services.filter(
    (s) =>
      s.verificationStatus === "workshop_confirmed" ||
      s.evidence.label === "strong",
  ).length;
  const avgEvidence =
    input.services.length === 0
      ? 0
      : Math.round(
          input.services.reduce((sum, s) => sum + s.evidence.score, 0) /
            input.services.length,
        );

  const mileage = input.mileage.score;
  const serviceEvidence = avgEvidence;
  const documentation = clamp(
    input.documentsCount === 0
      ? 15
      : 40 + Math.min(50, input.documentsCount * 12),
  );
  const sourceDiversity = clamp(
    25 + input.mileage.independentSources * 20 + (verified > 0 ? 15 : 0),
  );
  const timeline = clamp(
    input.services.length === 0
      ? 20
      : 50 +
          Math.min(30, input.services.length * 5) -
          input.mileage.missingPeriods * 8,
  );
  const consistency = clamp(
    90 -
      input.mileage.decreases * 30 -
      input.mileage.suspiciousJumps * 10 -
      input.mileage.conflicts.filter((c) => c.type !== "mileage_decrease" && c.type !== "mileage_jump")
        .length *
        5,
  );
  const workshop = clamp(
    verified === 0 ? 25 : 50 + Math.min(45, verified * 8),
  );
  const vin = input.hasVin ? 90 : 35;
  const dtcCompleteness =
    input.faultCount > 0 ? 75 : input.vehicleAgeYears > 3 ? 45 : 60;

  if (input.mileage.decreases === 0 && input.mileage.score > 0) {
    reasons.push({
      type: "plus",
      code: "mileage_consistent",
      text: sr
        ? "Kilometraža je konzistentna"
        : "Mileage consistent",
    });
  }
  if (input.hasVin) {
    reasons.push({
      type: "plus",
      code: "vin_present",
      text: sr ? "VIN je zabeležen" : "VIN on record",
    });
  }
  if (verified > 0) {
    reasons.push({
      type: "plus",
      code: "verified_services",
      text: sr
        ? `${verified} verifikovanih servisnih zapisa`
        : `${verified} verified service records`,
      weight: verified,
    });
  }
  if (input.mileage.independentSources >= 2) {
    reasons.push({
      type: "plus",
      code: "source_diversity",
      text: sr
        ? `${input.mileage.independentSources} nezavisna izvora kilometraže`
        : `${input.mileage.independentSources} independent mileage sources`,
    });
  }
  if (input.mileage.decreases > 0) {
    reasons.push({
      type: "minus",
      code: "mileage_conflict",
      text: sr
        ? "Moguća nedoslednost kilometraže — preporučena provera"
        : "Possible mileage inconsistency — verification recommended",
    });
  }
  if (input.mileage.missingPeriods > 0) {
    reasons.push({
      type: "neutral",
      code: "missing_periods",
      text: sr
        ? `${input.mileage.missingPeriods} period(a) bez dokumentacije`
        : `${input.mileage.missingPeriods} missing documentation period(s)`,
    });
  }
  if (input.services.length === 0) {
    reasons.push({
      type: "neutral",
      code: "no_services",
      text: sr
        ? "Nema servisne istorije — nepoznato"
        : "No service history — unknown",
    });
  }
  if (input.documentsCount === 0) {
    reasons.push({
      type: "neutral",
      code: "no_documents",
      text: sr
        ? "Nema priloženih dokumenata — nepoznato"
        : "No documents attached — unknown",
    });
  }

  const components = {
    mileage,
    serviceEvidence,
    documentation,
    sourceDiversity,
    timeline,
    consistency,
    workshop,
    vin,
    dtcCompleteness,
  };

  const weights = {
    mileage: 0.22,
    serviceEvidence: 0.18,
    documentation: 0.1,
    sourceDiversity: 0.1,
    timeline: 0.1,
    consistency: 0.15,
    workshop: 0.08,
    vin: 0.04,
    dtcCompleteness: 0.03,
  };

  const hasData =
    input.services.length > 0 ||
    input.mileage.score > 0 ||
    input.documentsCount > 0;

  let total = 0;
  for (const key of Object.keys(weights) as (keyof typeof weights)[]) {
    total += components[key] * weights[key];
  }

  const openConflicts = input.mileage.conflicts.length;
  if (openConflicts > 0) {
    total -= Math.min(20, openConflicts * 8);
  }

  const totalScore = hasData ? clamp(total) : 0;

  return {
    totalScore,
    level: levelFor(totalScore, hasData),
    components,
    reasons,
    openConflicts,
    verifiedServiceCount: verified,
    missingInfoCount: reasons.filter((r) => r.type === "neutral").length,
  };
}
