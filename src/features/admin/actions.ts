"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isUserPlan } from "@/features/billing/plans";
import { savePlanCatalogOverrides } from "@/features/billing/plan-catalog";
import { saveAiConfig } from "@/features/advisor/ai-config";
import {
  CRYPTO_WALLET_OPTIONS,
  type CryptoWalletOptionId,
} from "@/features/billing/crypto-wallet-options";
import { saveCryptoWalletConfig } from "@/features/billing/crypto-wallet";
import { saveStripeConfig } from "@/features/billing/stripe-config";
import {
  deletePartnerLogo,
  savePartnerLogo,
} from "@/features/landing/partner-logo";
import {
  getPartnersConfig,
  newPartnerId,
  PARTNERS_SETTINGS_KEY,
  placementsFromFormData,
  savePartnersConfig,
} from "@/features/landing/partners";
import { routing } from "@/i18n/routing";
import { writeAuditLog } from "./audit";
import { getAdminSessionUser, requestMeta } from "./auth/session";
import { can } from "./rbac";
import {
  activateUserMembershipAdmin,
  resetUserPasswordAdmin,
  softDeleteUserAdmin,
  updateUserAdmin,
} from "./users";
import { updateWorkshopAdmin } from "./workshops";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { WORKSHOP_PLANS } from "@/lib/db/schema/workshop";

function revalidateLandingPartners() {
  for (const locale of routing.locales) {
    revalidatePath(`/${locale}`);
    revalidatePath(`/${locale}/about`);
    revalidatePath(`/${locale}/contact`);
    revalidatePath(`/${locale}/privacy`);
    revalidatePath(`/${locale}/terms`);
    revalidatePath(`/${locale}/refund`);
    revalidatePath(`/${locale}/sample`);
  }
}

export async function adminUpdateUserAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:write")) {
    throw new Error("forbidden");
  }
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const planRaw = String(formData.get("plan") || "");
  const status = String(formData.get("status") || "");
  const name = String(formData.get("name") || "") || null;
  const country = String(formData.get("country") || "") || null;
  const meta = await requestMeta();
  await updateUserAdmin(
    admin.id,
    userId,
    {
      name,
      country,
      status: status || undefined,
      plan: isUserPlan(planRaw) ? planRaw : undefined,
    },
    meta.ip,
  );
  redirect(`/${locale}/admin/users/${userId}`);
}

/** After crypto/bank payment: grant Premium/Pro for N months (default 1). Auto-reverts via cron. */
export async function adminActivateMembershipAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:write")) {
    throw new Error("forbidden");
  }
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const planRaw = String(formData.get("membershipPlan") || "premium");
  const months = Number(formData.get("months") || 1);
  if (planRaw !== "premium" && planRaw !== "pro") {
    throw new Error("validation");
  }
  const meta = await requestMeta();
  await activateUserMembershipAdmin(
    admin.id,
    userId,
    planRaw,
    Number.isFinite(months) ? months : 1,
    meta.ip,
  );
  redirect(`/${locale}/admin/users/${userId}?membership=1`);
}

export async function adminResetPasswordAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:write")) throw new Error("forbidden");
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const password = String(formData.get("password") || "");
  if (password.length < 8) throw new Error("validation");
  const meta = await requestMeta();
  await resetUserPasswordAdmin(admin.id, userId, password, meta.ip);
  redirect(`/${locale}/admin/users/${userId}?pw=1`);
}

export async function adminDeleteUserAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:delete")) throw new Error("forbidden");
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const confirm = String(formData.get("confirm") || "");
  if (confirm !== "DELETE") throw new Error("validation");
  const meta = await requestMeta();
  await softDeleteUserAdmin(admin.id, userId, meta.ip);
  redirect(`/${locale}/admin/users`);
}

export async function adminUpdateWorkshopAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "workshops:write")) throw new Error("forbidden");
  const id = String(formData.get("workshopId") || "");
  const locale = String(formData.get("locale") || "en");
  const planRaw = String(formData.get("plan") || "");
  const name = String(formData.get("name") || "");
  const archived = String(formData.get("archived") || "") === "1";
  const plan = (WORKSHOP_PLANS as readonly string[]).includes(planRaw)
    ? (planRaw as WorkshopPlan)
    : undefined;
  const meta = await requestMeta();
  await updateWorkshopAdmin(
    admin.id,
    id,
    { plan, name: name || undefined, archived },
    meta.ip,
  );
  await writeAuditLog({
    adminId: admin.id,
    action: "workshop.update_form",
    entityType: "workshop",
    entityId: id,
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/workshops/${id}`);
}

export async function adminUpdatePlanCatalogAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "billing:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");

  function readNum(name: string, fallback: number) {
    const raw = String(formData.get(name) ?? "").trim();
    if (raw === "") return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  }

  function readPrice(name: string): number | null {
    const raw = String(formData.get(name) ?? "").trim();
    if (raw === "") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? n : null;
  }

  function readIntOrNull(name: string): number | null {
    const raw = String(formData.get(name) ?? "").trim();
    if (raw === "" || raw === "∞" || raw.toLowerCase() === "null") return null;
    const n = Number(raw);
    return Number.isFinite(n) ? Math.round(n) : null;
  }

  function readBool(name: string) {
    return formData.get(name) === "on" || formData.get(name) === "1";
  }

  const gb = (n: number) => Math.round(n * 1024 * 1024 * 1024);

  function readTrustTier(
    name: string,
    fallback: "basic" | "verified" | "certified",
  ): "basic" | "verified" | "certified" {
    const raw = String(formData.get(name) || fallback);
    if (raw === "basic" || raw === "verified" || raw === "certified") return raw;
    return fallback;
  }

  const b2c = {
    free: {
      priceEur: readPrice("b2c_free_priceEur") ?? 0,
      maxVehicles: Math.max(0, Math.round(readNum("b2c_free_maxVehicles", 1))),
      aiMonthly: Math.max(0, Math.round(readNum("b2c_free_aiMonthly", 10))),
      aiHistory: readIntOrNull("b2c_free_aiHistory"),
      aiAdvanced: readBool("b2c_free_aiAdvanced"),
      storageBytes: gb(Math.max(0, readNum("b2c_free_storageGb", 0.5))),
      pdfReports: readBool("b2c_free_pdfReports"),
      maxListings: Math.max(0, Math.round(readNum("b2c_free_maxListings", 1))),
      marketplaceMaxTrustTier: readTrustTier(
        "b2c_free_marketplaceMaxTrustTier",
        "basic",
      ),
      marketplaceVerifiedBadge: readBool("b2c_free_marketplaceVerifiedBadge"),
      marketplaceCertifiedBadge: readBool("b2c_free_marketplaceCertifiedBadge"),
      marketplaceAi: readBool("b2c_free_marketplaceAi"),
    },
    premium: {
      priceEur: readPrice("b2c_premium_priceEur"),
      maxVehicles: Math.max(0, Math.round(readNum("b2c_premium_maxVehicles", 5))),
      aiMonthly: Math.max(0, Math.round(readNum("b2c_premium_aiMonthly", 300))),
      aiHistory: readIntOrNull("b2c_premium_aiHistory"),
      aiAdvanced: readBool("b2c_premium_aiAdvanced"),
      storageBytes: gb(Math.max(0, readNum("b2c_premium_storageGb", 5))),
      pdfReports: readBool("b2c_premium_pdfReports"),
      maxListings: Math.max(
        0,
        Math.round(readNum("b2c_premium_maxListings", 999)),
      ),
      marketplaceMaxTrustTier: readTrustTier(
        "b2c_premium_marketplaceMaxTrustTier",
        "verified",
      ),
      marketplaceVerifiedBadge: readBool("b2c_premium_marketplaceVerifiedBadge"),
      marketplaceCertifiedBadge: readBool(
        "b2c_premium_marketplaceCertifiedBadge",
      ),
      marketplaceAi: readBool("b2c_premium_marketplaceAi"),
    },
    pro: {
      priceEur: readPrice("b2c_pro_priceEur"),
      maxVehicles: Math.max(0, Math.round(readNum("b2c_pro_maxVehicles", 15))),
      aiMonthly: Math.max(0, Math.round(readNum("b2c_pro_aiMonthly", 1000))),
      aiHistory: readIntOrNull("b2c_pro_aiHistory"),
      aiAdvanced: readBool("b2c_pro_aiAdvanced"),
      storageBytes: gb(Math.max(0, readNum("b2c_pro_storageGb", 20))),
      pdfReports: readBool("b2c_pro_pdfReports"),
      maxListings: Math.max(0, Math.round(readNum("b2c_pro_maxListings", 999))),
      marketplaceMaxTrustTier: readTrustTier(
        "b2c_pro_marketplaceMaxTrustTier",
        "certified",
      ),
      marketplaceVerifiedBadge: readBool("b2c_pro_marketplaceVerifiedBadge"),
      marketplaceCertifiedBadge: readBool("b2c_pro_marketplaceCertifiedBadge"),
      marketplaceAi: readBool("b2c_pro_marketplaceAi"),
    },
  };

  const b2b = {
    starter: {
      priceEur: readPrice("b2b_starter_priceEur"),
      maxUsers: readIntOrNull("b2b_starter_maxUsers"),
      aiMonthly: Math.max(0, Math.round(readNum("b2b_starter_aiMonthly", 100))),
      aiAdvanced: readBool("b2b_starter_aiAdvanced"),
      photos: readBool("b2b_starter_photos"),
      advancedStats: readBool("b2b_starter_advancedStats"),
      multiBranch: readBool("b2b_starter_multiBranch"),
      apiAccess: readBool("b2b_starter_apiAccess"),
    },
    professional: {
      priceEur: readPrice("b2b_professional_priceEur"),
      maxUsers: readIntOrNull("b2b_professional_maxUsers"),
      aiMonthly: Math.max(
        0,
        Math.round(readNum("b2b_professional_aiMonthly", 1000)),
      ),
      aiAdvanced: readBool("b2b_professional_aiAdvanced"),
      photos: readBool("b2b_professional_photos"),
      advancedStats: readBool("b2b_professional_advancedStats"),
      multiBranch: readBool("b2b_professional_multiBranch"),
      apiAccess: readBool("b2b_professional_apiAccess"),
    },
    business: {
      priceEur: readPrice("b2b_business_priceEur"),
      maxUsers: readIntOrNull("b2b_business_maxUsers"),
      aiMonthly: Math.max(0, Math.round(readNum("b2b_business_aiMonthly", 5000))),
      aiAdvanced: readBool("b2b_business_aiAdvanced"),
      photos: readBool("b2b_business_photos"),
      advancedStats: readBool("b2b_business_advancedStats"),
      multiBranch: readBool("b2b_business_multiBranch"),
      apiAccess: readBool("b2b_business_apiAccess"),
    },
    enterprise: {
      priceEur: readPrice("b2b_enterprise_priceEur"),
      maxUsers: readIntOrNull("b2b_enterprise_maxUsers"),
      aiMonthly: Math.max(
        0,
        Math.round(readNum("b2b_enterprise_aiMonthly", 50000)),
      ),
      aiAdvanced: readBool("b2b_enterprise_aiAdvanced"),
      photos: readBool("b2b_enterprise_photos"),
      advancedStats: readBool("b2b_enterprise_advancedStats"),
      multiBranch: readBool("b2b_enterprise_multiBranch"),
      apiAccess: readBool("b2b_enterprise_apiAccess"),
    },
  };

  await savePlanCatalogOverrides({
    overrides: {
      yearlyDiscountPercent: (() => {
        const raw = String(formData.get("yearlyDiscountPercent") || "20").trim();
        const n = Number(raw);
        if (!Number.isFinite(n)) return 20;
        return Math.min(90, Math.max(0, Math.round(n)));
      })(),
      b2c,
      b2b,
    },
    adminId: admin.id,
  });
  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "billing.catalog_update",
    entityType: "platform_settings",
    entityId: "billing.catalog",
    meta: { b2c, b2b, yearlyDiscountPercent: formData.get("yearlyDiscountPercent") },
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/billing?saved=1`);
}

export async function adminUpdateAiConfigAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "ai:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");
  const apiKeyRaw = String(formData.get("apiKey") || "");
  const clearApiKey =
    formData.get("clearApiKey") === "1" || formData.get("clearApiKey") === "on";
  const baseUrl = String(formData.get("baseUrl") || "").trim();
  const model = String(formData.get("model") || "").trim();
  const tempRaw = String(formData.get("temperature") || "").trim();
  const temperature =
    tempRaw === "" ? null : Number.isFinite(Number(tempRaw)) ? Number(tempRaw) : null;

  await saveAiConfig({
    adminId: admin.id,
    apiKey: apiKeyRaw,
    clearApiKey,
    baseUrl: baseUrl || null,
    model: model || null,
    temperature,
  });

  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "ai.config_update",
    entityType: "platform_settings",
    entityId: "ai.config",
    meta: {
      clearedKey: clearApiKey,
      keyUpdated: Boolean(apiKeyRaw.trim()) && !clearApiKey,
      baseUrl: baseUrl || null,
      model: model || null,
      temperature,
    },
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/ai?saved=1`);
}

export async function adminUpdateCryptoWalletAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "billing:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");
  const enabled =
    formData.get("enabled") === "1" || formData.get("enabled") === "on";
  const contactEmail = String(formData.get("contactEmail") || "").trim();

  const wallets: Partial<Record<CryptoWalletOptionId, string>> = {};
  for (const opt of CRYPTO_WALLET_OPTIONS) {
    wallets[opt.id] = String(formData.get(`wallet_${opt.id}`) || "");
  }

  await saveCryptoWalletConfig({
    adminId: admin.id,
    enabled,
    contactEmail: contactEmail || null,
    wallets,
  });

  const meta = await requestMeta();
  const configured = CRYPTO_WALLET_OPTIONS.filter(
    (o) => Boolean(wallets[o.id]?.trim()),
  ).map((o) => o.id);

  await writeAuditLog({
    adminId: admin.id,
    action: "billing.crypto_update",
    entityType: "platform_settings",
    entityId: "billing.crypto",
    meta: {
      enabled,
      contactEmail: contactEmail || null,
      wallets: configured,
    },
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/billing?crypto=1`);
}

export async function adminUpdateStripeConfigAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "billing:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");
  const checkoutEnabled =
    formData.get("checkoutEnabled") === "1" ||
    formData.get("checkoutEnabled") === "on";

  await saveStripeConfig({
    adminId: admin.id,
    secretKey: String(formData.get("secretKey") || ""),
    clearSecretKey:
      formData.get("clearSecretKey") === "1" ||
      formData.get("clearSecretKey") === "on",
    publishableKey: String(formData.get("publishableKey") || ""),
    clearPublishableKey:
      formData.get("clearPublishableKey") === "1" ||
      formData.get("clearPublishableKey") === "on",
    webhookSecret: String(formData.get("webhookSecret") || ""),
    clearWebhookSecret:
      formData.get("clearWebhookSecret") === "1" ||
      formData.get("clearWebhookSecret") === "on",
    pricePremium: String(formData.get("pricePremium") || "").trim() || null,
    pricePremiumYearly:
      String(formData.get("pricePremiumYearly") || "").trim() || null,
    pricePro: String(formData.get("pricePro") || "").trim() || null,
    priceProYearly:
      String(formData.get("priceProYearly") || "").trim() || null,
    priceB2bStarter:
      String(formData.get("priceB2bStarter") || "").trim() || null,
    priceB2bPro: String(formData.get("priceB2bPro") || "").trim() || null,
    priceB2bBusiness:
      String(formData.get("priceB2bBusiness") || "").trim() || null,
    checkoutEnabled,
  });

  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "billing.stripe_update",
    entityType: "platform_settings",
    entityId: "billing.stripe",
    meta: {
      checkoutEnabled,
      secretUpdated: Boolean(String(formData.get("secretKey") || "").trim()),
      webhookUpdated: Boolean(
        String(formData.get("webhookSecret") || "").trim(),
      ),
    },
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/billing?stripe=1`);
}

export async function adminAddPartnerAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "cms:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");
  const name = String(formData.get("name") || "").trim();
  const href = String(formData.get("href") || "").trim();
  const blurb = String(formData.get("blurb") || "").trim();
  const enabled =
    formData.get("enabled") === "1" || formData.get("enabled") === "on";
  const placements = placementsFromFormData(formData);
  const sortRaw = Number(formData.get("sortOrder") || "0");
  const logo = formData.get("logo");

  if (!name || !(logo instanceof File) || logo.size === 0) {
    redirect(`/${locale}/admin/partners?error=missing`);
  }

  let logoUrl: string;
  try {
    logoUrl = await savePartnerLogo(logo);
  } catch {
    redirect(`/${locale}/admin/partners?error=upload`);
  }

  const config = await getPartnersConfig();
  const maxSort = config.items.reduce(
    (max, item) => Math.max(max, item.sortOrder),
    -1,
  );
  const sortOrder = Number.isFinite(sortRaw) ? Math.round(sortRaw) : maxSort + 1;

  await savePartnersConfig({
    adminId: admin.id,
    items: [
      ...config.items,
      {
        id: newPartnerId(),
        name,
        logoUrl,
        href: href || null,
        blurb: blurb || null,
        sortOrder,
        enabled,
        placements,
      },
    ],
  });

  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "landing.partners_add",
    entityType: "platform_settings",
    entityId: PARTNERS_SETTINGS_KEY,
    meta: { name, enabled, sortOrder, placements },
    ip: meta.ip,
  });
  revalidateLandingPartners();
  redirect(`/${locale}/admin/partners?saved=1`);
}

export async function adminUpdatePartnerAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "cms:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");
  const id = String(formData.get("id") || "").trim();
  const name = String(formData.get("name") || "").trim();
  const href = String(formData.get("href") || "").trim();
  const blurb = String(formData.get("blurb") || "").trim();
  const enabled =
    formData.get("enabled") === "1" || formData.get("enabled") === "on";
  const placements = placementsFromFormData(formData);
  const sortRaw = Number(formData.get("sortOrder") || "0");
  const logo = formData.get("logo");

  if (!id || !name) {
    redirect(`/${locale}/admin/partners?error=missing`);
  }

  const config = await getPartnersConfig();
  const current = config.items.find((item) => item.id === id);
  if (!current) {
    redirect(`/${locale}/admin/partners?error=missing`);
  }

  let logoUrl = current.logoUrl;
  if (logo instanceof File && logo.size > 0) {
    try {
      logoUrl = await savePartnerLogo(logo);
      if (current.logoUrl && current.logoUrl !== logoUrl) {
        await deletePartnerLogo(current.logoUrl);
      }
    } catch {
      redirect(`/${locale}/admin/partners?error=upload`);
    }
  }

  await savePartnersConfig({
    adminId: admin.id,
    items: config.items.map((item) =>
      item.id === id
        ? {
            ...item,
            name,
            href: href || null,
            blurb: blurb || null,
            enabled,
            placements,
            sortOrder: Number.isFinite(sortRaw)
              ? Math.round(sortRaw)
              : item.sortOrder,
            logoUrl,
          }
        : item,
    ),
  });

  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "landing.partners_update",
    entityType: "platform_settings",
    entityId: PARTNERS_SETTINGS_KEY,
    meta: { id, name, enabled, placements },
    ip: meta.ip,
  });
  revalidateLandingPartners();
  redirect(`/${locale}/admin/partners?saved=1`);
}

export async function adminDeletePartnerAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "cms:write")) {
    throw new Error("forbidden");
  }
  const locale = String(formData.get("locale") || "en");
  const id = String(formData.get("id") || "").trim();
  const config = await getPartnersConfig();
  const current = config.items.find((item) => item.id === id);
  if (!current) {
    redirect(`/${locale}/admin/partners?error=missing`);
  }

  await savePartnersConfig({
    adminId: admin.id,
    items: config.items.filter((item) => item.id !== id),
  });
  await deletePartnerLogo(current.logoUrl);

  const meta = await requestMeta();
  await writeAuditLog({
    adminId: admin.id,
    action: "landing.partners_delete",
    entityType: "platform_settings",
    entityId: PARTNERS_SETTINGS_KEY,
    meta: { id, name: current.name },
    ip: meta.ip,
  });
  revalidateLandingPartners();
  redirect(`/${locale}/admin/partners?saved=1`);
}
