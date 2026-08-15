import type { TruthSource } from "@/lib/db/constants/truth-engine";
import {
  MILEAGE_CONFIRMATION_TOLERANCE_KM,
  MILEAGE_DECREASE_TOLERANCE_KM,
  MILEAGE_GAP_DAYS,
  MILEAGE_SUSPICIOUS_JUMP_KM_PER_YEAR,
  SOURCE_PRIORITY,
  clamp,
  confidenceForSource,
} from "./rules";
import { fingerprintConflict } from "./hash";

export type MileageObservation = {
  id: string;
  date: string;
  mileageKm: number;
  source: TruthSource;
  verificationStatus: string;
  confidence: number;
  label?: string;
  serviceRecordId?: string | null;
  evidenceCount?: number;
};

export type DetectedConflict = {
  type: "mileage_decrease" | "mileage_jump" | "duplicate_service" | "other";
  severity: "low" | "medium" | "high";
  title: string;
  description: string;
  fingerprint: string;
  observationAId: string;
  observationBId: string;
  metadata?: Record<string, unknown>;
};

export type MileageIntegrityResult = {
  score: number;
  monotonic: boolean;
  decreases: number;
  suspiciousJumps: number;
  missingPeriods: number;
  independentSources: number;
  confirmedBySources: number;
  reasons: Array<{ type: "plus" | "minus" | "neutral"; code: string; text: string }>;
  trustedCurrent: {
    mileageKm: number;
    confidence: number;
    sources: TruthSource[];
    status: string;
  } | null;
  conflicts: DetectedConflict[];
};

function parseDate(iso: string): number {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

export function sortObservations(
  observations: MileageObservation[],
): MileageObservation[] {
  return [...observations].sort((a, b) => {
    const d = parseDate(a.date) - parseDate(b.date);
    if (d !== 0) return d;
    return a.mileageKm - b.mileageKm;
  });
}

/**
 * Detect possible mileage inconsistencies.
 * Language must stay non-accusatory — no fraud claims.
 */
export function detectMileageConflicts(
  observations: MileageObservation[],
): DetectedConflict[] {
  const sorted = sortObservations(observations);
  const conflicts: DetectedConflict[] = [];

  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1];
    const curr = sorted[i];
    if (curr.mileageKm + MILEAGE_DECREASE_TOLERANCE_KM < prev.mileageKm) {
      conflicts.push({
        type: "mileage_decrease",
        severity: "high",
        title: "Possible mileage inconsistency",
        description: `Mileage decreased from ${prev.mileageKm.toLocaleString()} km (${prev.date}) to ${curr.mileageKm.toLocaleString()} km (${curr.date}). Further verification recommended.`,
        fingerprint: fingerprintConflict(
          "mileage_decrease",
          `${prev.date}:${prev.mileageKm}`,
          `${curr.date}:${curr.mileageKm}`,
        ),
        observationAId: prev.id,
        observationBId: curr.id,
        metadata: {
          fromKm: prev.mileageKm,
          toKm: curr.mileageKm,
          fromDate: prev.date,
          toDate: curr.date,
        },
      });
    }

    const years =
      Math.max(1 / 365, (parseDate(curr.date) - parseDate(prev.date)) / (365.25 * 86_400_000));
    const delta = curr.mileageKm - prev.mileageKm;
    if (delta > 0 && delta / years > MILEAGE_SUSPICIOUS_JUMP_KM_PER_YEAR) {
      conflicts.push({
        type: "mileage_jump",
        severity: "medium",
        title: "Unusual mileage increase",
        description: `Mileage rose by ${delta.toLocaleString()} km between ${prev.date} and ${curr.date}. This may be valid (high usage) — verification recommended if unexpected.`,
        fingerprint: fingerprintConflict(
          "mileage_jump",
          `${prev.date}:${prev.mileageKm}`,
          `${curr.date}:${curr.mileageKm}`,
        ),
        observationAId: prev.id,
        observationBId: curr.id,
        metadata: { deltaKm: delta, years: Number(years.toFixed(2)) },
      });
    }
  }

  return conflicts;
}

export function countMissingPeriods(observations: MileageObservation[]): number {
  const sorted = sortObservations(observations);
  let gaps = 0;
  for (let i = 1; i < sorted.length; i++) {
    const days =
      (parseDate(sorted[i].date) - parseDate(sorted[i - 1].date)) / 86_400_000;
    if (days > MILEAGE_GAP_DAYS) gaps += 1;
  }
  return gaps;
}

export function independentSourceCount(
  observations: MileageObservation[],
): number {
  return new Set(observations.map((o) => o.source)).size;
}

/**
 * Multi-source confirmation: observations within tolerance of the latest reading.
 */
export function confirmLatestMileage(
  observations: MileageObservation[],
): {
  confirmedBy: number;
  sources: TruthSource[];
  latest: MileageObservation | null;
} {
  const sorted = sortObservations(observations);
  const latest = sorted[sorted.length - 1] ?? null;
  if (!latest) return { confirmedBy: 0, sources: [], latest: null };

  const near = sorted.filter(
    (o) =>
      Math.abs(o.mileageKm - latest.mileageKm) <=
      MILEAGE_CONFIRMATION_TOLERANCE_KM,
  );
  const sources = [...new Set(near.map((o) => o.source))];
  return { confirmedBy: sources.length, sources, latest };
}

export function pickTrustedCurrentMileage(
  observations: MileageObservation[],
): MileageIntegrityResult["trustedCurrent"] {
  if (observations.length === 0) return null;

  const sorted = [...observations].sort((a, b) => {
    const p = SOURCE_PRIORITY[b.source] - SOURCE_PRIORITY[a.source];
    if (p !== 0) return p;
    return parseDate(b.date) - parseDate(a.date);
  });

  const best = sorted[0];
  const { confirmedBy, sources } = confirmLatestMileage(observations);
  const conf = confidenceForSource(best.source, {
    hasDocument: (best.evidenceCount ?? 0) > 0,
    independentSourceCount: Math.max(1, confirmedBy),
  });

  return {
    mileageKm: best.mileageKm,
    confidence: conf.confidence,
    sources: sources.length > 0 ? sources : [best.source],
    status: conf.verificationStatus,
  };
}

export function computeMileageIntegrity(
  observations: MileageObservation[],
): MileageIntegrityResult {
  const reasons: MileageIntegrityResult["reasons"] = [];
  const conflicts = detectMileageConflicts(observations);
  const decreases = conflicts.filter((c) => c.type === "mileage_decrease").length;
  const jumps = conflicts.filter((c) => c.type === "mileage_jump").length;
  const missingPeriods = countMissingPeriods(observations);
  const independentSources = independentSourceCount(observations);
  const { confirmedBy } = confirmLatestMileage(observations);
  const trustedCurrent = pickTrustedCurrentMileage(observations);

  let score = 45;

  if (observations.length === 0) {
    return {
      score: 0,
      monotonic: true,
      decreases: 0,
      suspiciousJumps: 0,
      missingPeriods: 0,
      independentSources: 0,
      confirmedBySources: 0,
      reasons: [
        {
          type: "neutral",
          code: "no_mileage_data",
          text: "No mileage observations yet — insufficient data (not a negative fact).",
        },
      ],
      trustedCurrent: null,
      conflicts: [],
    };
  }

  if (observations.length >= 3) {
    score += 15;
    reasons.push({
      type: "plus",
      code: "multiple_records",
      text: "Multiple mileage records on timeline",
    });
  }
  if (independentSources >= 2) {
    score += 12;
    reasons.push({
      type: "plus",
      code: "independent_sources",
      text: `Confirmed by ${independentSources} independent sources`,
    });
  }
  if (independentSources >= 3) {
    score += 8;
  }
  if (observations.some((o) => o.source === "OBD")) {
    score += 10;
    reasons.push({
      type: "plus",
      code: "obd_reading",
      text: "OBD reading available",
    });
  }
  if (observations.some((o) => o.source === "WORKSHOP")) {
    score += 10;
    reasons.push({
      type: "plus",
      code: "workshop_mileage",
      text: "Workshop mileage on record",
    });
  }
  if (decreases === 0) {
    score += 12;
    reasons.push({
      type: "plus",
      code: "no_decreases",
      text: "No mileage decreases detected",
    });
  } else {
    score -= Math.min(40, decreases * 22);
    reasons.push({
      type: "minus",
      code: "mileage_decrease",
      text: "Possible mileage inconsistency detected — verification recommended",
    });
  }
  if (jumps > 0) {
    score -= Math.min(15, jumps * 8);
    reasons.push({
      type: "minus",
      code: "mileage_jump",
      text: "Unusual mileage increase — may require verification",
    });
  }
  if (missingPeriods > 0) {
    score -= Math.min(12, missingPeriods * 4);
    reasons.push({
      type: "neutral",
      code: "missing_periods",
      text: `${missingPeriods} long undocumented mileage period(s) — unknown, not assumed fraudulent`,
    });
  }
  if (observations.every((o) => o.source === "USER")) {
    score -= 10;
    reasons.push({
      type: "minus",
      code: "manual_only",
      text: "Manual / user entry only",
    });
  }

  return {
    score: clamp(score),
    monotonic: decreases === 0,
    decreases,
    suspiciousJumps: jumps,
    missingPeriods,
    independentSources,
    confirmedBySources: confirmedBy,
    reasons,
    trustedCurrent,
    conflicts,
  };
}
