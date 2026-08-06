"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { createProviderCheckout, createProviderPortal } from "./providers";
import { isBillingInterval, isPaidPlan } from "./plans";
import type { PaidPlan } from "./plans";
import { resolveCryptoWalletConfig } from "./crypto-wallet";
import { sendEmail } from "@/lib/email/send";
import { rateLimit } from "@/lib/security/rate-limit";
import {
  isActiveProviderCheckoutLive,
  isActiveProviderConfigured,
} from "./providers";

export type BillingActionState = {
  ok: boolean;
  error?: string;
};

export type CryptoNotifyState = {
  ok: boolean;
  error?: string;
  skipped?: boolean;
};

const OFFICE_FALLBACK = "office@carcaredigital.com";

export async function notifyCryptoPaymentAction(
  _prev: CryptoNotifyState,
  formData: FormData,
): Promise<CryptoNotifyState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const limited = rateLimit(`crypto-notify:${user.id}`, 5, 60 * 60_000);
  if (!limited.ok) {
    return { ok: false, error: "rate_limited" };
  }

  const planRaw = String(formData.get("plan") || "").trim();
  if (!isPaidPlan(planRaw)) {
    return { ok: false, error: "invalid_plan" };
  }
  const plan = planRaw as PaidPlan;

  const asset = String(formData.get("asset") || "").trim();
  const network = String(formData.get("network") || "").trim();
  const address = String(formData.get("address") || "").trim();
  const amount = String(formData.get("amount") || "").trim();
  const txHash = String(formData.get("txHash") || "").trim().slice(0, 200);

  const crypto = await resolveCryptoWalletConfig();
  if (!crypto.enabled || !crypto.ready) {
    return { ok: false, error: "not_ready" };
  }

  const recipients = Array.from(
    new Set(
      [OFFICE_FALLBACK, crypto.contactEmail?.trim(), process.env.CRYPTO_CONTACT_EMAIL?.trim()]
        .filter((v): v is string => Boolean(v && v.includes("@"))),
    ),
  );

  const subject = `Crypto payment — ${plan} — ${user.email}`;
  const lines = [
    `Account: ${user.email}`,
    `User id: ${user.id}`,
    `Plan: ${plan}`,
    `Amount: ${amount || "—"}`,
    `Asset: ${asset || "—"}`,
    `Network: ${network || "—"}`,
    `Address: ${address || "—"}`,
    `Tx hash: ${txHash || "(not provided)"}`,
    `Submitted at: ${new Date().toISOString()}`,
  ];
  const text = lines.join("\n");
  const html = `<pre style="font-family:ui-monospace,monospace;font-size:14px;line-height:1.5">${lines
    .map((l) =>
      l
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;"),
    )
    .join("\n")}</pre>`;

  const result = await sendEmail({
    to: recipients,
    subject,
    text,
    html,
  });
  if (!result.ok) {
    console.error("[crypto-notify] email failed", result.error);
    return { ok: false, error: "send_failed" };
  }

  return { ok: true, skipped: Boolean(result.skipped) };
}

export async function createCheckoutAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  if (!(await isActiveProviderCheckoutLive())) {
    redirect(
      `/${locale}/app/billing?error=${
        (await isActiveProviderConfigured()) ? "coming_soon" : "not_configured"
      }`,
    );
  }

  const plan = String(formData.get("plan") || "");
  const intervalRaw = String(formData.get("interval") || "monthly");
  if (!isPaidPlan(plan)) {
    redirect(`/${locale}/app/billing?error=invalid_plan`);
  }

  try {
    const { url } = await createProviderCheckout({
      userId: user.id,
      email: user.email,
      name: user.name,
      plan,
      interval: isBillingInterval(intervalRaw) ? intervalRaw : "monthly",
      locale,
      tenant: "b2c",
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
      error instanceof Error &&
      (error.message === "LEMON_VARIANT_MISSING" ||
        error.message === "FASTSPRING_PRODUCT_MISSING")
        ? "price_missing"
        : "checkout_failed";
    redirect(`/${locale}/app/billing?error=${code}`);
  }
}

export async function createPortalAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  if (!(await isActiveProviderConfigured())) {
    redirect(`/${locale}/app/billing?error=not_configured`);
  }

  try {
    const { url } = await createProviderPortal({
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
