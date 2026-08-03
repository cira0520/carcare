import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";

export const STRIPE_CONFIG_KEY = "billing.stripe";

export type StripeConfigStored = {
  secretKey?: string | null;
  publishableKey?: string | null;
  webhookSecret?: string | null;
  pricePremium?: string | null;
  pricePremiumYearly?: string | null;
  pricePro?: string | null;
  priceProYearly?: string | null;
  priceB2bStarter?: string | null;
  priceB2bPro?: string | null;
  priceB2bBusiness?: string | null;
  /** When true, public card/Apple/Google/PayPal checkout is offered */
  checkoutEnabled?: boolean;
};

export type ResolvedStripeConfig = {
  secretKey: string | null;
  publishableKey: string | null;
  webhookSecret: string | null;
  pricePremium: string | null;
  pricePremiumYearly: string | null;
  pricePro: string | null;
  priceProYearly: string | null;
  priceB2bStarter: string | null;
  priceB2bPro: string | null;
  priceB2bBusiness: string | null;
  checkoutEnabled: boolean;
  source: "database" | "env" | "none";
  secretKeyHint: string | null;
  webhookSecretHint: string | null;
  envConfigured: boolean;
  dbConfigured: boolean;
};

function maskSecret(key: string | null | undefined): string | null {
  const t = key?.trim();
  if (!t) return null;
  if (t.length <= 10) return "••••";
  return `${t.slice(0, 7)}…${t.slice(-4)}`;
}

function pick(
  dbValue: string | null | undefined,
  envValue: string | null | undefined,
): string | null {
  const d = dbValue?.trim();
  if (d) return d;
  const e = envValue?.trim();
  return e || null;
}

export async function getStoredStripeConfig(): Promise<StripeConfigStored> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, STRIPE_CONFIG_KEY))
      .limit(1);
    const raw = rows[0]?.valueJson;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StripeConfigStored;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function resolveStripeConfig(): Promise<ResolvedStripeConfig> {
  const stored = await getStoredStripeConfig();
  const envSecret = process.env.STRIPE_SECRET_KEY?.trim() || null;
  const dbSecret = stored.secretKey?.trim() || null;
  const secretKey = dbSecret || envSecret;

  const source: ResolvedStripeConfig["source"] = dbSecret
    ? "database"
    : envSecret
      ? "env"
      : "none";

  const hasDbToggle = typeof stored.checkoutEnabled === "boolean";
  const envCheckout =
    (process.env.STRIPE_CHECKOUT_ENABLED ?? "false").trim().toLowerCase() ===
    "true";
  const checkoutEnabled = hasDbToggle
    ? Boolean(stored.checkoutEnabled)
    : envCheckout;

  return {
    secretKey,
    publishableKey: pick(
      stored.publishableKey,
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    ),
    webhookSecret: pick(
      stored.webhookSecret,
      process.env.STRIPE_WEBHOOK_SECRET,
    ),
    pricePremium: pick(stored.pricePremium, process.env.STRIPE_PRICE_PREMIUM),
    pricePremiumYearly: pick(
      stored.pricePremiumYearly,
      process.env.STRIPE_PRICE_PREMIUM_YEARLY,
    ),
    pricePro: pick(stored.pricePro, process.env.STRIPE_PRICE_PRO),
    priceProYearly: pick(
      stored.priceProYearly,
      process.env.STRIPE_PRICE_PRO_YEARLY,
    ),
    priceB2bStarter: pick(
      stored.priceB2bStarter,
      process.env.STRIPE_PRICE_B2B_STARTER,
    ),
    priceB2bPro: pick(stored.priceB2bPro, process.env.STRIPE_PRICE_B2B_PRO),
    priceB2bBusiness: pick(
      stored.priceB2bBusiness,
      process.env.STRIPE_PRICE_B2B_BUSINESS,
    ),
    checkoutEnabled,
    source,
    secretKeyHint: maskSecret(secretKey),
    webhookSecretHint: maskSecret(
      pick(stored.webhookSecret, process.env.STRIPE_WEBHOOK_SECRET),
    ),
    envConfigured: Boolean(envSecret),
    dbConfigured: Boolean(dbSecret),
  };
}

export async function isStripeConfigured(): Promise<boolean> {
  const c = await resolveStripeConfig();
  return Boolean(c.secretKey);
}

export async function isStripeCheckoutLive(): Promise<boolean> {
  const c = await resolveStripeConfig();
  return Boolean(c.secretKey) && c.checkoutEnabled;
}

function keepOrReplace(
  incoming: string | null | undefined,
  existing: string | null | undefined,
  clear: boolean,
): string | null {
  if (clear) return null;
  if (incoming != null && String(incoming).trim() !== "") {
    return String(incoming).trim();
  }
  return existing?.trim() || null;
}

export async function saveStripeConfig(input: {
  adminId: string;
  secretKey?: string | null;
  clearSecretKey?: boolean;
  publishableKey?: string | null;
  clearPublishableKey?: boolean;
  webhookSecret?: string | null;
  clearWebhookSecret?: boolean;
  pricePremium?: string | null;
  pricePremiumYearly?: string | null;
  pricePro?: string | null;
  priceProYearly?: string | null;
  priceB2bStarter?: string | null;
  priceB2bPro?: string | null;
  priceB2bBusiness?: string | null;
  checkoutEnabled: boolean;
}): Promise<void> {
  const existing = await getStoredStripeConfig();

  const next: StripeConfigStored = {
    secretKey: keepOrReplace(
      input.secretKey,
      existing.secretKey,
      Boolean(input.clearSecretKey),
    ),
    publishableKey: keepOrReplace(
      input.publishableKey,
      existing.publishableKey,
      Boolean(input.clearPublishableKey),
    ),
    webhookSecret: keepOrReplace(
      input.webhookSecret,
      existing.webhookSecret,
      Boolean(input.clearWebhookSecret),
    ),
    pricePremium: input.pricePremium?.trim() || null,
    pricePremiumYearly: input.pricePremiumYearly?.trim() || null,
    pricePro: input.pricePro?.trim() || null,
    priceProYearly: input.priceProYearly?.trim() || null,
    priceB2bStarter: input.priceB2bStarter?.trim() || null,
    priceB2bPro: input.priceB2bPro?.trim() || null,
    priceB2bBusiness: input.priceB2bBusiness?.trim() || null,
    checkoutEnabled: input.checkoutEnabled,
  };

  const db = await getDb();
  const valueJson = JSON.stringify(next);
  const rows = await db
    .select({ key: platformSettings.key })
    .from(platformSettings)
    .where(eq(platformSettings.key, STRIPE_CONFIG_KEY))
    .limit(1);

  if (rows[0]) {
    await db
      .update(platformSettings)
      .set({
        valueJson,
        updatedAt: new Date(),
        updatedByAdminId: input.adminId,
      })
      .where(eq(platformSettings.key, STRIPE_CONFIG_KEY));
  } else {
    await db.insert(platformSettings).values({
      key: STRIPE_CONFIG_KEY,
      valueJson,
      updatedByAdminId: input.adminId,
    });
  }
}
