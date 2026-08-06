import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import {
  resolveAllUserPlans,
  resolveAllWorkshopPlans,
} from "@/features/billing/plan-catalog";
import {
  CRYPTO_WALLET_OPTIONS,
  type CryptoWalletOptionId,
} from "@/features/billing/crypto-wallet-options";
import {
  getStoredCryptoConfig,
  resolveCryptoWalletConfig,
} from "@/features/billing/crypto-wallet";
import { resolveStripeConfig } from "@/features/billing/stripe-config";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { can } from "@/features/admin/rbac";
import { AdminBillingCatalogForm } from "@/features/admin/AdminBillingCatalogForm";
import { AdminCryptoWalletForm } from "@/features/admin/AdminCryptoWalletForm";
import { AdminStripeConfigForm } from "@/features/admin/AdminStripeConfigForm";
import { AdminPageHeader, AdminStatCard } from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; crypto?: string; stripe?: string }>;
};

export default async function AdminBillingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, "billing:read");
  const t = await getTranslations("admin");
  const [m, b2c, b2b, admin, cryptoResolved, cryptoStored, stripe, priceCatalog] =
    await Promise.all([
      getAdminDashboardMetrics(),
      resolveAllUserPlans(),
      resolveAllWorkshopPlans(),
      getAdminSessionUser(),
      resolveCryptoWalletConfig(),
      getStoredCryptoConfig(),
      resolveStripeConfig(),
      resolvePublicPriceCatalog(),
    ]);
  const canEdit = Boolean(admin && can(admin.role, "billing:write"));

  const walletDefaults: Partial<Record<CryptoWalletOptionId, string>> = {
    ...(cryptoStored.wallets ?? {}),
  };
  for (const w of cryptoResolved.wallets) {
    if (!walletDefaults[w.id]) walletDefaults[w.id] = w.address;
  }

  const optionLabels: Record<string, string> = {};
  for (const opt of CRYPTO_WALLET_OPTIONS) {
    optionLabels[opt.id] = t(`cryptoConfig.options.${opt.id}`);
  }

  return (
    <div className="max-w-3xl">
      <AdminPageHeader
        title={t("billingTitle")}
        description={t("billingSubtitle")}
      />

      {sp.saved === "1" ? (
        <p
          className="mb-5 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm"
          role="status"
        >
          {t("billingSaved")}
        </p>
      ) : null}

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminStatCard label="MRR" value={`€${m.finance.mrr}`} />
        <AdminStatCard label="ARR" value={`€${m.finance.arr}`} />
        <AdminStatCard label="B2C" value={`€${m.finance.b2cMrr}`} />
        <AdminStatCard label="B2B" value={`€${m.finance.b2bMrr}`} />
      </div>

      <AdminStripeConfigForm
        locale={locale}
        canEdit={canEdit}
        saved={sp.stripe === "1"}
        status={{
          source: stripe.source,
          secretKeyHint: stripe.secretKeyHint,
          webhookSecretHint: stripe.webhookSecretHint,
          checkoutEnabled: stripe.checkoutEnabled,
          publishableKey: stripe.publishableKey ?? "",
          pricePremium: stripe.pricePremium ?? "",
          pricePremiumYearly: stripe.pricePremiumYearly ?? "",
          pricePro: stripe.pricePro ?? "",
          priceProYearly: stripe.priceProYearly ?? "",
          priceB2bStarter: stripe.priceB2bStarter ?? "",
          priceB2bPro: stripe.priceB2bPro ?? "",
          priceB2bBusiness: stripe.priceB2bBusiness ?? "",
        }}
        labels={{
          title: t("stripeConfig.title"),
          hint: t("stripeConfig.hint"),
          secretKey: t("stripeConfig.secretKey"),
          secretKeyPlaceholder: t("stripeConfig.secretKeyPlaceholder"),
          clearSecretKey: t("stripeConfig.clearSecretKey"),
          publishableKey: t("stripeConfig.publishableKey"),
          clearPublishableKey: t("stripeConfig.clearPublishableKey"),
          webhookSecret: t("stripeConfig.webhookSecret"),
          webhookSecretPlaceholder: t("stripeConfig.webhookSecretPlaceholder"),
          clearWebhookSecret: t("stripeConfig.clearWebhookSecret"),
          checkoutEnabled: t("stripeConfig.checkoutEnabled"),
          pricePremium: t("stripeConfig.pricePremium"),
          pricePremiumYearly: t("stripeConfig.pricePremiumYearly"),
          pricePro: t("stripeConfig.pricePro"),
          priceProYearly: t("stripeConfig.priceProYearly"),
          priceB2bStarter: t("stripeConfig.priceB2bStarter"),
          priceB2bPro: t("stripeConfig.priceB2bPro"),
          priceB2bBusiness: t("stripeConfig.priceB2bBusiness"),
          status: t("stripeConfig.status"),
          sourceNone: t("stripeConfig.sourceNone"),
          sourceEnv: t("stripeConfig.sourceEnv"),
          sourceDb: t("stripeConfig.sourceDb"),
          save: t("stripeConfig.save"),
          saved: t("stripeConfig.saved"),
        }}
      />

      <AdminBillingCatalogForm
        locale={locale}
        canEdit={canEdit}
        yearlyDiscountPercent={priceCatalog.yearlyDiscountPercent}
        b2c={b2c}
        b2b={b2b}
        labels={{
          save: t("save"),
          b2cTitle: t("billingB2c"),
          b2bTitle: t("billingB2b"),
          marketplaceTitle: t("billingMarketplace"),
          price: t("billingField.price"),
          yearlyPreview: t("billingField.yearlyPreview"),
          yearlyDiscount: t("billingField.yearlyDiscount"),
          yearlyDiscountHint: t("billingField.yearlyDiscountHint"),
          maxVehicles: t("billingField.maxVehicles"),
          maxUsers: t("billingField.maxUsers"),
          aiMonthly: t("billingField.aiMonthly"),
          maxListings: t("billingField.maxListings"),
          maxTrustTier: t("billingField.maxTrustTier"),
          verifiedBadge: t("billingField.verifiedBadge"),
          certifiedBadge: t("billingField.certifiedBadge"),
          marketplaceAi: t("billingField.marketplaceAi"),
        }}
      />

      <p className="mt-5 text-xs text-muted">{t("billingNote")}</p>

      <AdminCryptoWalletForm
        locale={locale}
        canEdit={canEdit}
        enabled={cryptoResolved.enabled}
        contactEmail={cryptoResolved.contactEmail}
        source={cryptoResolved.source}
        wallets={walletDefaults}
        saved={sp.crypto === "1"}
        labels={{
          title: t("cryptoConfig.title"),
          hint: t("cryptoConfig.hint"),
          enabled: t("cryptoConfig.enabled"),
          contactEmail: t("cryptoConfig.contactEmail"),
          address: t("cryptoConfig.address"),
          save: t("cryptoConfig.save"),
          saved: t("cryptoConfig.saved"),
          status: t("cryptoConfig.status"),
          sourceNone: t("cryptoConfig.sourceNone"),
          sourceEnv: t("cryptoConfig.sourceEnv"),
          sourceDb: t("cryptoConfig.sourceDb"),
          optionLabels,
        }}
      />
    </div>
  );
}
