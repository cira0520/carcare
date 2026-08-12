"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { isActiveProviderConfigured, isActiveProviderCheckoutLive } from "@/features/billing/providers";
import { requireWorkshopPermission } from "../access";
import { isB2bPaidPlan, WORKSHOP_PLANS, type B2bPaidPlan } from "../plans";
import {
  createWorkshopCheckoutSession,
  createWorkshopPortalSession,
  setWorkshopPlanDev,
} from "./service";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";

function rethrowRedirect(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "digest" in error &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  ) {
    throw error;
  }
}

export async function createWorkshopCheckoutAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const workshopId = String(formData.get("workshopId") || "");
  const plan = String(formData.get("plan") || "");
  await requireWorkshopPermission(user.id, workshopId, "billing.manage");

  if (!(await isActiveProviderConfigured())) {
    redirect(`/${locale}/workshop/billing?error=not_configured`);
  }
  if (!(await isActiveProviderCheckoutLive())) {
    redirect(`/${locale}/workshop/billing?error=coming_soon`);
  }
  if (!isB2bPaidPlan(plan)) {
    redirect(`/${locale}/workshop/billing?error=invalid_plan`);
  }

  try {
    const access = await requireWorkshopPermission(
      user.id,
      workshopId,
      "billing.manage",
    );
    const url = await createWorkshopCheckoutSession({
      workshopId,
      plan: plan as B2bPaidPlan,
      email: access.workshop.email || user.email,
      name: access.workshop.name,
      locale,
      userId: user.id,
    });
    redirect(url);
  } catch (error) {
    rethrowRedirect(error);
    const code =
      error instanceof Error && error.message === "LEMON_VARIANT_MISSING"
        ? "price_missing"
        : "checkout_failed";
    redirect(`/${locale}/workshop/billing?error=${code}`);
  }
}

export async function createWorkshopPortalAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const workshopId = String(formData.get("workshopId") || "");
  const access = await requireWorkshopPermission(
    user.id,
    workshopId,
    "billing.manage",
  );

  if (!(await isActiveProviderConfigured())) {
    redirect(`/${locale}/workshop/billing?error=not_configured`);
  }

  try {
    const url = await createWorkshopPortalSession({
      workshopId,
      email: access.workshop.email || user.email,
      name: access.workshop.name,
      locale,
    });
    redirect(url);
  } catch (error) {
    rethrowRedirect(error);
    redirect(`/${locale}/workshop/billing?error=portal_failed`);
  }
}

export async function setWorkshopDevPlanAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || "en");
  if (!user) redirect(`/${locale}/login`);
  if (
    process.env.NODE_ENV !== "development" ||
    (await isActiveProviderConfigured())
  ) {
    redirect(`/${locale}/workshop/billing`);
  }
  const workshopId = String(formData.get("workshopId") || "");
  const plan = String(formData.get("plan") || "starter");
  await requireWorkshopPermission(user.id, workshopId, "billing.manage");
  if (!(WORKSHOP_PLANS as readonly string[]).includes(plan)) {
    redirect(`/${locale}/workshop/billing?error=invalid_plan`);
  }
  await setWorkshopPlanDev(workshopId, plan as WorkshopPlan);
  redirect(`/${locale}/workshop/billing?success=1`);
}
