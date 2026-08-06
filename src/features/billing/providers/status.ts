import type { SubscriptionStatus } from "@/lib/db/schema/subscriptions";

/** Map Lemon Squeezy subscription statuses → internal. */
export function mapLemonStatus(raw: string | null | undefined): SubscriptionStatus {
  switch ((raw || "").toLowerCase()) {
    case "active":
    case "paid":
      return "active";
    case "on_trial":
      return "active";
    case "paused":
      return "paused";
    case "past_due":
    case "unpaid":
      return "past_due";
    case "cancelled":
    case "canceled":
      return "canceled";
    case "expired":
      return "expired";
    default:
      return "inactive";
  }
}

/** Map FastSpring subscription statuses → internal. */
export function mapFastSpringStatus(
  raw: string | null | undefined,
): SubscriptionStatus {
  switch ((raw || "").toLowerCase()) {
    case "active":
      return "active";
    case "trial":
    case "trialing":
      return "active";
    case "overdue":
      return "past_due";
    case "canceled":
    case "cancelled":
      return "canceled";
    case "deactivated":
    case "expired":
    case "completed":
      return "expired";
    case "paused":
      return "paused";
    case "failed":
      return "failed";
    default:
      return "inactive";
  }
}

/**
 * Whether entitlements should be granted for this internal status.
 * cancel_at_period_end still keeps access while status remains active.
 */
export function statusGrantsEntitlements(
  status: SubscriptionStatus,
  opts?: { cancelAtPeriodEnd?: boolean; periodEnd?: Date | null },
): boolean {
  if (status === "active" || status === "past_due") {
    if (
      opts?.cancelAtPeriodEnd &&
      opts.periodEnd &&
      opts.periodEnd.getTime() <= Date.now()
    ) {
      return false;
    }
    return true;
  }
  return false;
}
