import type { UserPlan } from "@/lib/db/schema/users";
import {
  getPlanEntitlements,
  normalizeUserPlan,
  isUserPlan,
} from "@/features/billing/plans";

export type PlanLimits = {
  monthly: number;
  /** Max messages kept in conversation; null = unlimited */
  history: number | null;
  advanced: boolean;
};

export { isUserPlan, normalizeUserPlan };

export function getPlanLimits(
  plan: UserPlan | string | null | undefined,
): PlanLimits {
  const e = getPlanEntitlements(plan);
  return {
    monthly: e.aiMonthly,
    history: e.aiHistory,
    advanced: e.aiAdvanced,
  };
}

export const PLAN_LIMITS: Record<UserPlan, PlanLimits> = {
  free: getPlanLimits("free"),
  premium: getPlanLimits("premium"),
  pro: getPlanLimits("pro"),
};

/** Calendar month key, e.g. "2026-08" */
export function currentYearMonth(date = new Date()): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}
