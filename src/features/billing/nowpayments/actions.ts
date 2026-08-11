"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  isBillingInterval,
  isPaidPlan,
  type PaidPlan,
  type BillingInterval,
} from "@/features/billing/plans";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import { getAppBaseUrl } from "@/features/billing/providers/config";
import { rateLimit } from "@/lib/security/rate-limit";
import { createNowPaymentsInvoice } from "@/features/billing/nowpayments/client";
import { isNowPaymentsEnabled } from "@/features/billing/nowpayments/config";
import { buildNowPaymentsOrderId } from "@/features/billing/nowpayments/ipn";
import { PLAN_DISPLAY_NAMES } from "@/features/billing/plans";

export async function createNowPaymentsCheckoutAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  if (!isNowPaymentsEnabled()) {
    redirect(`/${locale}/app/billing?error=crypto_not_configured`);
  }

  const limited = rateLimit(`nowpayments:checkout:${user.id}`, 10, 60 * 60_000);
  if (!limited.ok) {
    redirect(`/${locale}/app/billing?error=rate_limited`);
  }

  const planRaw = String(formData.get("plan") || "").trim();
  const intervalRaw = String(formData.get("interval") || "monthly").trim();
  if (!isPaidPlan(planRaw) || !isBillingInterval(intervalRaw)) {
    redirect(`/${locale}/app/billing?error=invalid_plan`);
  }
  const plan = planRaw as PaidPlan;
  const interval = intervalRaw as BillingInterval;

  const catalog = await resolvePublicPriceCatalog();
  const priceRow = catalog.b2c[plan];
  const amount =
    interval === "yearly" ? priceRow.yearlyEur : priceRow.monthlyEur;
  if (amount == null || amount <= 0) {
    redirect(`/${locale}/app/billing?error=price_missing`);
  }

  const base = getAppBaseUrl();
  const orderId = buildNowPaymentsOrderId({
    userId: user.id,
    plan,
    interval,
  });
  const displayName = PLAN_DISPLAY_NAMES[plan];
  const period = interval === "yearly" ? "12 months" : "1 month";

  try {
    const invoice = await createNowPaymentsInvoice({
      priceAmount: amount,
      priceCurrency: "eur",
      orderId,
      orderDescription: `CarCare Digital ${displayName} (${period}) — ${user.email}`,
      ipnCallbackUrl: `${base}/api/webhooks/nowpayments`,
      successUrl: `${base}/${locale}/app/billing?success=1&plan=${plan}&crypto=1`,
      cancelUrl: `${base}/${locale}/app/billing?canceled=1`,
    });
    redirect(invoice.invoiceUrl);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    console.error("[nowpayments] checkout", error);
    redirect(`/${locale}/app/billing?error=checkout_failed`);
  }
}
