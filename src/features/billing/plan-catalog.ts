import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";
import type { UserPlan } from "@/lib/db/schema/users";
import { USER_PLANS } from "@/lib/db/schema/users";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { WORKSHOP_PLANS } from "@/lib/db/schema/workshop";
import {
  PLAN_ENTITLEMENTS,
  normalizeUserPlan,
  type PlanEntitlements,
} from "@/features/billing/plans";
import {
  WORKSHOP_ENTITLEMENTS,
  normalizeWorkshopPlan,
  type WorkshopEntitlements,
} from "@/features/workshop/plans";

export const PLAN_CATALOG_KEY = "billing.catalog";

export type PlanCatalogOverrides = {
  /** Percent off monthly×12 when paying yearly (default 20). */
  yearlyDiscountPercent?: number;
  b2c?: Partial<Record<UserPlan, Partial<PlanEntitlements>>>;
  b2b?: Partial<Record<WorkshopPlan, Partial<WorkshopEntitlements>>>;
};

function mergePlan(
  base: PlanEntitlements,
  override?: Partial<PlanEntitlements>,
): PlanEntitlements {
  if (!override) return { ...base };
  return {
    maxVehicles:
      override.maxVehicles !== undefined
        ? Number(override.maxVehicles)
        : base.maxVehicles,
    aiMonthly:
      override.aiMonthly !== undefined
        ? Number(override.aiMonthly)
        : base.aiMonthly,
    aiHistory:
      override.aiHistory !== undefined ? override.aiHistory : base.aiHistory,
    aiAdvanced:
      override.aiAdvanced !== undefined
        ? Boolean(override.aiAdvanced)
        : base.aiAdvanced,
    storageBytes:
      override.storageBytes !== undefined
        ? Number(override.storageBytes)
        : base.storageBytes,
    pdfReports:
      override.pdfReports !== undefined
        ? Boolean(override.pdfReports)
        : base.pdfReports,
    priceEur:
      override.priceEur !== undefined ? override.priceEur : base.priceEur,
    maxListings:
      override.maxListings !== undefined
        ? Number(override.maxListings)
        : base.maxListings,
    marketplaceMaxTrustTier:
      override.marketplaceMaxTrustTier !== undefined
        ? override.marketplaceMaxTrustTier
        : base.marketplaceMaxTrustTier,
    marketplaceVerifiedBadge:
      override.marketplaceVerifiedBadge !== undefined
        ? Boolean(override.marketplaceVerifiedBadge)
        : base.marketplaceVerifiedBadge,
    marketplaceCertifiedBadge:
      override.marketplaceCertifiedBadge !== undefined
        ? Boolean(override.marketplaceCertifiedBadge)
        : base.marketplaceCertifiedBadge,
    marketplaceAi:
      override.marketplaceAi !== undefined
        ? Boolean(override.marketplaceAi)
        : base.marketplaceAi,
  };
}

function mergeWorkshop(
  base: WorkshopEntitlements,
  override?: Partial<WorkshopEntitlements>,
): WorkshopEntitlements {
  if (!override) return { ...base };
  return {
    maxUsers:
      override.maxUsers !== undefined ? override.maxUsers : base.maxUsers,
    aiMonthly:
      override.aiMonthly !== undefined
        ? Number(override.aiMonthly)
        : base.aiMonthly,
    aiAdvanced:
      override.aiAdvanced !== undefined
        ? Boolean(override.aiAdvanced)
        : base.aiAdvanced,
    photos:
      override.photos !== undefined ? Boolean(override.photos) : base.photos,
    advancedStats:
      override.advancedStats !== undefined
        ? Boolean(override.advancedStats)
        : base.advancedStats,
    multiBranch:
      override.multiBranch !== undefined
        ? Boolean(override.multiBranch)
        : base.multiBranch,
    apiAccess:
      override.apiAccess !== undefined
        ? Boolean(override.apiAccess)
        : base.apiAccess,
    priceEur:
      override.priceEur !== undefined ? override.priceEur : base.priceEur,
  };
}

export async function getPlanCatalogOverrides(): Promise<PlanCatalogOverrides> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, PLAN_CATALOG_KEY))
      .limit(1);
    const raw = rows[0]?.valueJson;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PlanCatalogOverrides;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function savePlanCatalogOverrides(input: {
  overrides: PlanCatalogOverrides;
  adminId: string;
}): Promise<void> {
  const db = await getDb();
  const valueJson = JSON.stringify(input.overrides);
  const existing = await db
    .select({ key: platformSettings.key })
    .from(platformSettings)
    .where(eq(platformSettings.key, PLAN_CATALOG_KEY))
    .limit(1);

  if (existing[0]) {
    await db
      .update(platformSettings)
      .set({
        valueJson,
        updatedAt: new Date(),
        updatedByAdminId: input.adminId,
      })
      .where(eq(platformSettings.key, PLAN_CATALOG_KEY));
  } else {
    await db.insert(platformSettings).values({
      key: PLAN_CATALOG_KEY,
      valueJson,
      updatedByAdminId: input.adminId,
    });
  }
}

export async function resolveUserPlanEntitlements(
  plan: UserPlan | string | null | undefined,
): Promise<PlanEntitlements> {
  const key = normalizeUserPlan(plan);
  const overrides = await getPlanCatalogOverrides();
  return mergePlan(PLAN_ENTITLEMENTS[key], overrides.b2c?.[key]);
}

export async function resolveWorkshopPlanEntitlements(
  plan: WorkshopPlan | string | null | undefined,
): Promise<WorkshopEntitlements> {
  const key = normalizeWorkshopPlan(plan);
  const overrides = await getPlanCatalogOverrides();
  return mergeWorkshop(WORKSHOP_ENTITLEMENTS[key], overrides.b2b?.[key]);
}

export async function resolveAllUserPlans(): Promise<
  Record<UserPlan, PlanEntitlements>
> {
  const overrides = await getPlanCatalogOverrides();
  const out = {} as Record<UserPlan, PlanEntitlements>;
  for (const plan of USER_PLANS) {
    out[plan] = mergePlan(PLAN_ENTITLEMENTS[plan], overrides.b2c?.[plan]);
  }
  return out;
}

export async function resolveAllWorkshopPlans(): Promise<
  Record<WorkshopPlan, WorkshopEntitlements>
> {
  const overrides = await getPlanCatalogOverrides();
  const out = {} as Record<WorkshopPlan, WorkshopEntitlements>;
  for (const plan of WORKSHOP_PLANS) {
    out[plan] = mergeWorkshop(
      WORKSHOP_ENTITLEMENTS[plan],
      overrides.b2b?.[plan],
    );
  }
  return out;
}
