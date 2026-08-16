/**
 * Fail-closed provider product/variant → internal plan mapping.
 * Unknown identifiers never default to a paid plan.
 */
import type { BillingInterval, PaidPlan } from "@/features/billing/plans";
import { planFromLemonVariantId } from "@/features/billing/plans";
import type { UserPlan } from "@/lib/db/schema/users";
import {
  workshopPlanFromLemonVariantId,
} from "@/features/workshop/plans";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";

export type PlanMapResult<T extends string> =
  | { ok: true; plan: T }
  | { ok: false; error: "missing_product_id" | "unknown_product" };

export type FastSpringProductAllowlist = {
  premiumMonthly: string | null;
  premiumYearly: string | null;
  proMonthly: string | null;
  proYearly: string | null;
};

function pickEnv(...keys: string[]): string | null {
  for (const key of keys) {
    const v = process.env[key]?.trim();
    if (v) return v;
  }
  return null;
}

/** Env allowlist used for FastSpring product → plan mapping (fail-closed). */
export function resolveFastSpringProductAllowlist(
  overrides?: Partial<FastSpringProductAllowlist>,
): FastSpringProductAllowlist {
  return {
    premiumMonthly:
      overrides?.premiumMonthly ??
      pickEnv("FASTSPRING_PREMIUM_MONTHLY_ID", "FASTSPRING_VARIANT_PREMIUM"),
    premiumYearly:
      overrides?.premiumYearly ??
      pickEnv(
        "FASTSPRING_PREMIUM_YEARLY_ID",
        "FASTSPRING_VARIANT_PREMIUM_YEARLY",
      ),
    proMonthly:
      overrides?.proMonthly ??
      pickEnv("FASTSPRING_PRO_MONTHLY_ID", "FASTSPRING_VARIANT_PRO"),
    proYearly:
      overrides?.proYearly ??
      pickEnv("FASTSPRING_PRO_YEARLY_ID", "FASTSPRING_VARIANT_PRO_YEARLY"),
  };
}

/**
 * Map a Lemon Squeezy B2C variant id to a paid plan.
 * Unknown / missing → reject (never default Premium).
 */
export async function mapLemonB2cVariantToPlan(
  variantId: string | null | undefined,
): Promise<PlanMapResult<PaidPlan>> {
  if (variantId == null || String(variantId).trim() === "") {
    return { ok: false, error: "missing_product_id" };
  }
  const plan: UserPlan = await planFromLemonVariantId(String(variantId));
  if (plan === "premium" || plan === "pro") {
    return { ok: true, plan };
  }
  return { ok: false, error: "unknown_product" };
}

/**
 * Map a Lemon Squeezy B2B variant id to a workshop plan.
 */
export async function mapLemonB2bVariantToPlan(
  variantId: string | null | undefined,
): Promise<PlanMapResult<WorkshopPlan>> {
  if (variantId == null || String(variantId).trim() === "") {
    return { ok: false, error: "missing_product_id" };
  }
  const plan = await workshopPlanFromLemonVariantId(String(variantId));
  if (!plan) return { ok: false, error: "unknown_product" };
  return { ok: true, plan };
}

/**
 * Exact allowlist match of FastSpring product path → PaidPlan.
 * No fuzzy includes("pro"); no default Premium; ignores client plan names.
 */
export function mapFastSpringProductToPlan(
  productPath: string | null | undefined,
  cfg: FastSpringProductAllowlist = resolveFastSpringProductAllowlist(),
): PlanMapResult<PaidPlan> {
  if (productPath == null || String(productPath).trim() === "") {
    return { ok: false, error: "missing_product_id" };
  }
  const p = String(productPath).trim().toLowerCase();

  const entries: Array<{ id: string | null; plan: PaidPlan }> = [
    { id: cfg.premiumMonthly, plan: "premium" },
    { id: cfg.premiumYearly, plan: "premium" },
    { id: cfg.proMonthly, plan: "pro" },
    { id: cfg.proYearly, plan: "pro" },
  ];

  for (const entry of entries) {
    if (entry.id && entry.id.trim().toLowerCase() === p) {
      return { ok: true, plan: entry.plan };
    }
  }

  return { ok: false, error: "unknown_product" };
}

/** Resolve configured FastSpring product path for checkout. */
export function fastSpringProductPathFor(
  plan: PaidPlan,
  interval: BillingInterval,
  cfg: FastSpringProductAllowlist = resolveFastSpringProductAllowlist(),
): string | null {
  if (plan === "premium") {
    return interval === "yearly" ? cfg.premiumYearly : cfg.premiumMonthly;
  }
  return interval === "yearly" ? cfg.proYearly : cfg.proMonthly;
}
