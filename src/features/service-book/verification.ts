import type { VerificationStatus } from "@/lib/db/schema/service-records";
import { VERIFICATION_STATUSES } from "@/lib/db/schema/service-records";

export const VERIFICATION_WEIGHTS: Record<VerificationStatus, number> = {
  workshop_confirmed: 100,
  receipt: 70,
  owner: 35,
  unverified: 10,
};

export type TrustLevel = "low" | "fair" | "good" | "excellent" | "none";

export type HistoryTrust = {
  score: number;
  level: TrustLevel;
  total: number;
  counts: Record<VerificationStatus, number>;
};

export function isVerificationStatus(
  value: unknown,
): value is VerificationStatus {
  return (
    typeof value === "string" &&
    (VERIFICATION_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * Resolve status from evidence.
 * workshop_confirmed always wins if chosen.
 * PDF receipt upgrades to receipt unless already workshop_confirmed.
 */
export function resolveVerificationStatus(input: {
  preferred?: VerificationStatus | null;
  hasReceipt: boolean;
}): VerificationStatus {
  if (input.preferred === "workshop_confirmed") {
    return "workshop_confirmed";
  }
  if (input.hasReceipt) {
    return "receipt";
  }
  if (input.preferred && input.preferred !== "receipt") {
    return input.preferred;
  }
  return "owner";
}

export function computeHistoryTrust(
  statuses: Array<string | null | undefined>,
): HistoryTrust {
  const counts: Record<VerificationStatus, number> = {
    workshop_confirmed: 0,
    receipt: 0,
    owner: 0,
    unverified: 0,
  };

  if (statuses.length === 0) {
    return { score: 0, level: "none", total: 0, counts };
  }

  let sum = 0;
  for (const raw of statuses) {
    const status: VerificationStatus = isVerificationStatus(raw)
      ? raw
      : "unverified";
    counts[status] += 1;
    sum += VERIFICATION_WEIGHTS[status];
  }

  const score = Math.round(sum / statuses.length);
  let level: TrustLevel = "low";
  if (score >= 75) level = "excellent";
  else if (score >= 50) level = "good";
  else if (score >= 25) level = "fair";

  return { score, level, total: statuses.length, counts };
}
