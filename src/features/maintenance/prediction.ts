/**
 * Predictive maintenance estimates from existing service + mileage data.
 * Language is deliberately soft: estimated / recommended — never guaranteed.
 */

export type MaintenancePrediction = {
  kind: "service_interval";
  estimatedDueKm: number | null;
  estimatedDueDate: string | null;
  kmRemaining: number | null;
  daysRemaining: number | null;
  confidence: "low" | "medium" | "high";
  status: "ok" | "approaching" | "overdue" | "unknown";
  reason: string;
  source: "SYSTEM";
};

const DEFAULT_INTERVAL_KM = 10_000;
const DEFAULT_INTERVAL_MONTHS = 12;

function addMonths(date: Date, months: number) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function predictNextService(input: {
  locale?: string;
  currentKm: number;
  lastServiceAt: string | null;
  lastServiceKm: number | null;
  /** Observed average interval from history when ≥2 services */
  observedIntervalKm?: number | null;
}): MaintenancePrediction {
  const sr = input.locale?.startsWith("sr");
  if (!input.lastServiceAt) {
    return {
      kind: "service_interval",
      estimatedDueKm: null,
      estimatedDueDate: null,
      kmRemaining: null,
      daysRemaining: null,
      confidence: "low",
      status: "unknown",
      reason: sr
        ? "Nedovoljno podataka — unesite poslednji servis za procenu."
        : "Insufficient data — log the last service to estimate the next one.",
      source: "SYSTEM",
    };
  }

  const intervalKm =
    input.observedIntervalKm && input.observedIntervalKm > 2000
      ? Math.round(input.observedIntervalKm)
      : DEFAULT_INTERVAL_KM;
  const confidence: MaintenancePrediction["confidence"] =
    input.observedIntervalKm && input.observedIntervalKm > 2000
      ? "medium"
      : "low";

  const lastDate = new Date(input.lastServiceAt);
  const dueDate = addMonths(lastDate, DEFAULT_INTERVAL_MONTHS);
  const dueKm =
    input.lastServiceKm != null ? input.lastServiceKm + intervalKm : null;
  const kmRemaining =
    dueKm != null ? dueKm - input.currentKm : null;
  const daysRemaining = Math.round(
    (dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  let status: MaintenancePrediction["status"] = "ok";
  if (
    (kmRemaining != null && kmRemaining < 0) ||
    daysRemaining < 0
  ) {
    status = "overdue";
  } else if (
    (kmRemaining != null && kmRemaining <= 1500) ||
    daysRemaining <= 45
  ) {
    status = "approaching";
  }

  const reason = sr
    ? `Procenjeno na osnovu intervala ~${intervalKm.toLocaleString("sr-RS")} km / ${DEFAULT_INTERVAL_MONTHS} meseci od poslednjeg servisa. Ovo nije garantovani datum kvara.`
    : `Estimated from a ~${intervalKm.toLocaleString("en-US")} km / ${DEFAULT_INTERVAL_MONTHS}-month interval since last service. This is not a guaranteed failure date.`;

  return {
    kind: "service_interval",
    estimatedDueKm: dueKm,
    estimatedDueDate: dueDate.toISOString().slice(0, 10),
    kmRemaining,
    daysRemaining,
    confidence,
    status,
    reason,
    source: "SYSTEM",
  };
}

export function observeServiceIntervalKm(
  services: Array<{ odometerKm: number | null }>,
): number | null {
  const kms = services
    .map((s) => s.odometerKm)
    .filter((k): k is number => k != null)
    .sort((a, b) => a - b);
  if (kms.length < 2) return null;
  const gaps: number[] = [];
  for (let i = 1; i < kms.length; i += 1) {
    const g = kms[i]! - kms[i - 1]!;
    if (g >= 2000 && g <= 30_000) gaps.push(g);
  }
  if (!gaps.length) return null;
  return Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
}
