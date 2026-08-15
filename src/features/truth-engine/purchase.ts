import type { VehicleIntegrityScore } from "./integrity";
import type { VehicleHealthScore } from "./health";
import type { MissingInfoItem } from "./missing";
import type { AnomalyFinding } from "./anomalies";

export type PurchaseAssessment = {
  integrityScore: number;
  healthScore: number;
  purchaseRisk: "low" | "medium" | "high" | "unknown";
  recommendation:
    | "PROCEED_WITH_CARE"
    | "INSPECT_BEFORE_PURCHASE"
    | "HIGH_CAUTION"
    | "INSUFFICIENT_DATA";
  reasons: string[];
  warnings: string[];
};

/**
 * Used-car buying mode — separate from Integrity and Health scores.
 * Never recommend based only on a single number.
 */
export function assessPurchase(input: {
  integrity: VehicleIntegrityScore;
  health: VehicleHealthScore;
  askingPrice?: number | null;
  missing: MissingInfoItem[];
  anomalies: AnomalyFinding[];
  locale?: string;
}): PurchaseAssessment {
  const sr = input.locale === "sr";
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (
    input.integrity.level === "insufficient" &&
    input.health.level === "insufficient"
  ) {
    return {
      integrityScore: input.integrity.totalScore,
      healthScore: input.health.totalScore,
      purchaseRisk: "unknown",
      recommendation: "INSUFFICIENT_DATA",
      reasons: [
        sr
          ? "Nedovoljno dokumentacije za procenu kupovine"
          : "Insufficient documentation for a purchase assessment",
      ],
      warnings: input.missing.slice(0, 5).map((m) => m.text),
    };
  }

  if (input.integrity.totalScore >= 80) {
    reasons.push(
      sr
        ? "Jaka dokumentacija i konzistentna istorija"
        : "Strong documentation and consistent history",
    );
  } else if (input.integrity.totalScore >= 55) {
    reasons.push(
      sr
        ? "Delimična dokumentacija — proverite nedostajuće stavke"
        : "Partial documentation — review missing items",
    );
  } else {
    warnings.push(
      sr
        ? "Niska pouzdanost istorije — detaljna provera preporučena"
        : "Low history integrity — detailed inspection recommended",
    );
  }

  if (input.health.totalScore >= 75) {
    reasons.push(
      sr
        ? "Dostupni podaci ukazuju na solidno operativno stanje"
        : "Available data suggests solid operational condition",
    );
  } else if (input.health.totalScore > 0) {
    warnings.push(
      sr
        ? "Zdravlje vozila zahteva pažnju na osnovu dostupnih podataka"
        : "Vehicle health needs attention based on available data",
    );
  }

  for (const m of input.missing.slice(0, 4)) {
    warnings.push(m.text);
  }
  for (const a of input.anomalies.filter((x) => x.severity !== "low").slice(0, 3)) {
    warnings.push(a.title);
  }

  let purchaseRisk: PurchaseAssessment["purchaseRisk"] = "medium";
  let recommendation: PurchaseAssessment["recommendation"] =
    "INSPECT_BEFORE_PURCHASE";

  if (input.integrity.totalScore >= 85 && input.health.totalScore >= 75 && input.anomalies.filter((a) => a.severity === "high").length === 0) {
    purchaseRisk = "low";
    recommendation = "PROCEED_WITH_CARE";
  } else if (
    input.integrity.totalScore < 50 ||
    input.anomalies.some((a) => a.severity === "high")
  ) {
    purchaseRisk = "high";
    recommendation = "HIGH_CAUTION";
  }

  return {
    integrityScore: input.integrity.totalScore,
    healthScore: input.health.totalScore,
    purchaseRisk,
    recommendation,
    reasons,
    warnings,
  };
}
