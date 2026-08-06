import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";

export const LEMON_CONFIG_KEY = "billing.lemon";

export type LemonConfigStored = {
  apiKey?: string | null;
  webhookSecret?: string | null;
  storeId?: string | null;
  variantPremium?: string | null;
  variantPremiumYearly?: string | null;
  variantPro?: string | null;
  variantProYearly?: string | null;
  variantB2bStarter?: string | null;
  variantB2bPro?: string | null;
  variantB2bBusiness?: string | null;
  /** When true, public card checkout via Lemon Squeezy is offered */
  checkoutEnabled?: boolean;
};

export type ResolvedLemonConfig = {
  apiKey: string | null;
  webhookSecret: string | null;
  storeId: string | null;
  variantPremium: string | null;
  variantPremiumYearly: string | null;
  variantPro: string | null;
  variantProYearly: string | null;
  variantB2bStarter: string | null;
  variantB2bPro: string | null;
  variantB2bBusiness: string | null;
  checkoutEnabled: boolean;
  source: "database" | "env" | "none";
  apiKeyHint: string | null;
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

export async function getStoredLemonConfig(): Promise<LemonConfigStored> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, LEMON_CONFIG_KEY))
      .limit(1);
    const raw = rows[0]?.valueJson;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as LemonConfigStored;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function resolveLemonConfig(): Promise<ResolvedLemonConfig> {
  const stored = await getStoredLemonConfig();
  const envKey = process.env.LEMON_SQUEEZY_API_KEY?.trim() || null;
  const dbKey = stored.apiKey?.trim() || null;
  const apiKey = dbKey || envKey;

  const source: ResolvedLemonConfig["source"] = dbKey
    ? "database"
    : envKey
      ? "env"
      : "none";

  const hasDbToggle = typeof stored.checkoutEnabled === "boolean";
  const envCheckout =
    (process.env.LEMON_SQUEEZY_CHECKOUT_ENABLED ?? "false")
      .trim()
      .toLowerCase() === "true";
  const checkoutEnabled = hasDbToggle
    ? Boolean(stored.checkoutEnabled)
    : envCheckout;

  return {
    apiKey,
    webhookSecret: pick(
      stored.webhookSecret,
      process.env.LEMON_SQUEEZY_WEBHOOK_SECRET,
    ),
    storeId: pick(stored.storeId, process.env.LEMON_SQUEEZY_STORE_ID),
    variantPremium: pick(
      stored.variantPremium,
      process.env.LEMON_SQUEEZY_VARIANT_PREMIUM,
    ),
    variantPremiumYearly: pick(
      stored.variantPremiumYearly,
      process.env.LEMON_SQUEEZY_VARIANT_PREMIUM_YEARLY,
    ),
    variantPro: pick(stored.variantPro, process.env.LEMON_SQUEEZY_VARIANT_PRO),
    variantProYearly: pick(
      stored.variantProYearly,
      process.env.LEMON_SQUEEZY_VARIANT_PRO_YEARLY,
    ),
    variantB2bStarter: pick(
      stored.variantB2bStarter,
      process.env.LEMON_SQUEEZY_VARIANT_B2B_STARTER,
    ),
    variantB2bPro: pick(
      stored.variantB2bPro,
      process.env.LEMON_SQUEEZY_VARIANT_B2B_PRO,
    ),
    variantB2bBusiness: pick(
      stored.variantB2bBusiness,
      process.env.LEMON_SQUEEZY_VARIANT_B2B_BUSINESS,
    ),
    checkoutEnabled,
    source,
    apiKeyHint: maskSecret(apiKey),
    webhookSecretHint: maskSecret(
      pick(stored.webhookSecret, process.env.LEMON_SQUEEZY_WEBHOOK_SECRET),
    ),
    envConfigured: Boolean(envKey),
    dbConfigured: Boolean(dbKey),
  };
}

export async function isLemonConfigured(): Promise<boolean> {
  const c = await resolveLemonConfig();
  return Boolean(c.apiKey && c.storeId);
}

export async function isLemonCheckoutLive(): Promise<boolean> {
  const c = await resolveLemonConfig();
  return Boolean(c.apiKey && c.storeId) && c.checkoutEnabled;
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

export async function saveLemonConfig(input: {
  adminId: string;
  apiKey?: string | null;
  clearApiKey?: boolean;
  webhookSecret?: string | null;
  clearWebhookSecret?: boolean;
  storeId?: string | null;
  variantPremium?: string | null;
  variantPremiumYearly?: string | null;
  variantPro?: string | null;
  variantProYearly?: string | null;
  variantB2bStarter?: string | null;
  variantB2bPro?: string | null;
  variantB2bBusiness?: string | null;
  checkoutEnabled: boolean;
}): Promise<void> {
  const existing = await getStoredLemonConfig();

  const next: LemonConfigStored = {
    apiKey: keepOrReplace(
      input.apiKey,
      existing.apiKey,
      Boolean(input.clearApiKey),
    ),
    webhookSecret: keepOrReplace(
      input.webhookSecret,
      existing.webhookSecret,
      Boolean(input.clearWebhookSecret),
    ),
    storeId: input.storeId?.trim() || null,
    variantPremium: input.variantPremium?.trim() || null,
    variantPremiumYearly: input.variantPremiumYearly?.trim() || null,
    variantPro: input.variantPro?.trim() || null,
    variantProYearly: input.variantProYearly?.trim() || null,
    variantB2bStarter: input.variantB2bStarter?.trim() || null,
    variantB2bPro: input.variantB2bPro?.trim() || null,
    variantB2bBusiness: input.variantB2bBusiness?.trim() || null,
    checkoutEnabled: input.checkoutEnabled,
  };

  const db = await getDb();
  const valueJson = JSON.stringify(next);
  const rows = await db
    .select({ key: platformSettings.key })
    .from(platformSettings)
    .where(eq(platformSettings.key, LEMON_CONFIG_KEY))
    .limit(1);

  if (rows[0]) {
    await db
      .update(platformSettings)
      .set({
        valueJson,
        updatedAt: new Date(),
        updatedByAdminId: input.adminId,
      })
      .where(eq(platformSettings.key, LEMON_CONFIG_KEY));
  } else {
    await db.insert(platformSettings).values({
      key: LEMON_CONFIG_KEY,
      valueJson,
      updatedByAdminId: input.adminId,
    });
  }
}
