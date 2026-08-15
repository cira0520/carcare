/**
 * Lightweight Vehicle Health Score (mechanical / operational appearance).
 * Kept intentionally separate from Vehicle Integrity Score.
 * This is NOT a substitute for a full inspection.
 */

import { clamp } from "./rules";

export type HealthInput = {
  services: Array<{ type: string; title: string; servedAt: string }>;
  activeFaults: Array<{ kind: string; severity: string | null }>;
  currentKm: number;
  year: number;
  locale?: string;
};

export type VehicleHealthScore = {
  totalScore: number;
  level: "excellent" | "good" | "fair" | "low" | "insufficient";
  reasons: Array<{ type: "plus" | "minus" | "neutral"; text: string }>;
};

export function computeVehicleHealthScore(input: HealthInput): VehicleHealthScore {
  const sr = input.locale === "sr";
  const reasons: VehicleHealthScore["reasons"] = [];
  const age = Math.max(0, new Date().getFullYear() - input.year);

  if (input.services.length === 0 && input.activeFaults.length === 0) {
    return {
      totalScore: 0,
      level: "insufficient",
      reasons: [
        {
          type: "neutral",
          text: sr
            ? "Nedovoljno podataka za procenu zdravlja"
            : "Insufficient data for health assessment",
        },
      ],
    };
  }

  let score = 70;

  const activeDtc = input.activeFaults.filter((f) => f.kind === "dtc");
  const high = input.activeFaults.filter((f) => f.severity === "high").length;

  if (activeDtc.length === 0 && input.activeFaults.length === 0) {
    score += 10;
    reasons.push({
      type: "plus",
      text: sr ? "Nema aktivnih kvarova u evidenciji" : "No active faults on record",
    });
  }
  if (activeDtc.length > 0) {
    score -= Math.min(30, activeDtc.length * 10);
    reasons.push({
      type: "minus",
      text: sr
        ? `${activeDtc.length} aktivnih DTC kodova`
        : `${activeDtc.length} active DTC code(s)`,
    });
  }
  if (high > 0) {
    score -= Math.min(20, high * 12);
  }

  const oilish = input.services.filter((s) =>
    /oil|ulje|small_service|major_service/i.test(`${s.type} ${s.title}`),
  );
  if (oilish.length >= 2) {
    score += 8;
    reasons.push({
      type: "plus",
      text: sr ? "Redovni servisi ulja" : "Regular oil / service intervals",
    });
  } else if (input.currentKm > 80_000 && oilish.length === 0) {
    score -= 8;
    reasons.push({
      type: "neutral",
      text: sr
        ? "Istorija zamene ulja nepoznata"
        : "Oil-change history unknown",
    });
  }

  if (age > 12 && input.currentKm > 250_000) {
    score -= 5;
  }

  const totalScore = clamp(score);
  let level: VehicleHealthScore["level"] = "fair";
  if (totalScore >= 85) level = "excellent";
  else if (totalScore >= 70) level = "good";
  else if (totalScore < 45) level = "low";

  return { totalScore, level, reasons };
}
