"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { createCheckoutSession } from "./checkout";
import { createBillingPortalSession } from "./portal";
import {
  isBillingInterval,
  isPaidPlan,
  isStripeCheckoutLive,
  isStripeConfigured,
} from "./plans";

export type BillingActionState = {
  ok: boolean;
  error?: string;
};

export async function createCheckoutAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  if (!(await isStripeCheckoutLive())) {
    redirect(
      `/${locale}/app/billing?error=${
        (await isStripeConfigured()) ? "coming_soon" : "not_configured"
      }`,
    );
  }

  const plan = String(formData.get("plan") || "");
  const intervalRaw = String(formData.get("interval") || "monthly");
  if (!isPaidPlan(plan)) {
    redirect(`/${locale}/app/billing?error=invalid_plan`);
  }

  try {
    const url = await createCheckoutSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      plan,
      interval: isBillingInterval(intervalRaw) ? intervalRaw : "monthly",
      locale,
    });
    redirect(url);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    console.error("checkout failed", error);
    const code =
      error instanceof Error && error.message === "STRIPE_PRICE_MISSING"
        ? "price_missing"
        : "checkout_failed";
    redirect(`/${locale}/app/billing?error=${code}`);
  }
}

export async function createPortalAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  if (!(await isStripeConfigured())) {
    redirect(`/${locale}/app/billing?error=not_configured`);
  }

  try {
    const url = await createBillingPortalSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      locale,
    });
    redirect(url);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    console.error("portal failed", error);
    redirect(`/${locale}/app/billing?error=portal_failed`);
  }
}
