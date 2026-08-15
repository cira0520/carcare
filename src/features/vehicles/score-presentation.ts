import type { VehicleHealthStatus } from "@/features/dashboard/service";

/** Lightweight health score from existing garage status — not mechanical diagnosis. */
export function healthScoreFromStatus(status: VehicleHealthStatus): {
  score: number;
  level: string;
} {
  switch (status) {
    case "good":
      return { score: 86, level: "good" };
    case "due_soon":
      return { score: 68, level: "fair" };
    case "overdue":
      return { score: 48, level: "low" };
    default:
      return { score: 0, level: "insufficient" };
  }
}

/** Map history trust (0–100) to integrity presentation. */
export function integrityFromTrust(trustScore: number, totalRecords: number): {
  score: number;
  level: string;
} {
  if (totalRecords === 0) return { score: 0, level: "insufficient" };
  let level = "low";
  if (trustScore >= 75) level = "excellent";
  else if (trustScore >= 50) level = "good";
  else if (trustScore >= 25) level = "fair";
  return { score: trustScore, level };
}
