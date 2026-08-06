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
import { resolveLemonConfig } from "@/features/billing/lemon-config";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import {
  getBillingOverviewMetrics,
  getPaymentProvider,
  getPaymentMode,
} from "@/features/billing/providers";
import { resolveFastSpringConfig } from "@/features/billing/providers/fastspring-adapter";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { can } from "@/features/admin/rbac";
import { AdminBillingCatalogForm } from "@/features/admin/AdminBillingCatalogForm";
import { AdminCryptoWalletForm } from "@/features/admin/AdminCryptoWalletForm";
import { AdminLemonConfigForm } from "@/features/admin/AdminLemonConfigForm";
import { AdminPageHeader, AdminStatCard } from "@/features/admin/ui";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; crypto?: string; lemon?: string }>;
};

export default async function AdminBillingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, "billing:read");
  const t = await getTranslations("admin");
  const [
    m,
    b2c,
    b2b,
    admin,
    cryptoResolved,
    cryptoStored,
    lemon,
    priceCatalog,
    subMetrics,
  ] = await Promise.all([
    getAdminDashboardMetrics(),
    resolveAllUserPlans(),
    resolveAllWorkshopPlans(),
    getAdminSessionUser(),
    resolveCryptoWalletConfig(),
    getStoredCryptoConfig(),
    resolveLemonConfig(),
    resolvePublicPriceCatalog(),
    getBillingOverviewMetrics().catch(() => null),
  ]);
  const canEdit = Boolean(admin && can(admin.role, "billing:write"));
  const activeProvider = getPaymentProvider();
  const paymentMode = getPaymentMode();
  const fs = resolveFastSpringConfig();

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

      <div className="mb-4 rounded-lg border border-border bg-surface px-4 py-3 text-sm text-muted">
        <p>
          Active provider:{" "}
          <span className="font-medium text-foreground">{activeProvider}</span>
          {" · "}
          Mode:{" "}
          <span className="font-medium text-foreground">{paymentMode}</span>
          {" · "}
          Set via <code className="text-xs">PAYMENT_PROVIDER</code> /{" "}
          <code className="text-xs">PAYMENT_MODE</code>
        </p>
        <p className="mt-1 text-xs">
          Webhooks: <code>/api/webhooks/lemonsqueezy</code>,{" "}
          <code>/api/webhooks/fastspring</code>
          {fs.username ? " · FastSpring API credentials present" : " · FastSpring not configured in env"}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminStatCard label="MRR" value={`€${m.finance.mrr}`} />
        <AdminStatCard label="ARR" value={`€${m.finance.arr}`} />
        <AdminStatCard label="B2C" value={`€${m.finance.b2cMrr}`} />
        <AdminStatCard label="B2B" value={`€${m.finance.b2bMrr}`} />
      </div>

      {subMetrics ? (
        <div className="mb-8">
          <h2 className="mb-3 text-sm font-semibold text-foreground">
            Subscriptions overview
          </h2>
          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <AdminStatCard label="Total" value={subMetrics.total} />
            <AdminStatCard label="Active" value={subMetrics.active} />
            <AdminStatCard label="Canceled" value={subMetrics.canceled} />
            <AdminStatCard label="Past due" value={subMetrics.pastDue} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.entries(subMetrics.byProvider).map(([provider, stats]) => (
              <div
                key={provider}
                className="rounded-lg border border-border bg-surface px-4 py-3 text-sm"
              >
                <p className="font-medium text-foreground capitalize">
                  {provider}
                </p>
                <p className="mt-1 text-muted">
                  Active {stats.active} · Canceled {stats.canceled} · Expired{" "}
                  {stats.expired} · Total {stats.total}
                </p>
              </div>
            ))}
            {Object.keys(subMetrics.byProvider).length === 0 ? (
              <p className="text-sm text-muted">
                No provider subscriptions recorded yet (webhooks populate this
                table).
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      <AdminLemonConfigForm
        locale={locale}
        canEdit={canEdit}
        saved={sp.lemon === "1"}
        status={{
          source: lemon.source,
          apiKeyHint: lemon.apiKeyHint,
          webhookSecretHint: lemon.webhookSecretHint,
          checkoutEnabled: lemon.checkoutEnabled,
          storeId: lemon.storeId ?? "",
          variantPremium: lemon.variantPremium ?? "",
          variantPremiumYearly: lemon.variantPremiumYearly ?? "",
          variantPro: lemon.variantPro ?? "",
          variantProYearly: lemon.variantProYearly ?? "",
          variantB2bStarter: lemon.variantB2bStarter ?? "",
          variantB2bPro: lemon.variantB2bPro ?? "",
          variantB2bBusiness: lemon.variantB2bBusiness ?? "",
        }}
        labels={{
          title: t("lemonConfig.title"),
          hint: t("lemonConfig.hint"),
          apiKey: t("lemonConfig.apiKey"),
          apiKeyPlaceholder: t("lemonConfig.apiKeyPlaceholder"),
          clearApiKey: t("lemonConfig.clearApiKey"),
          storeId: t("lemonConfig.storeId"),
          webhookSecret: t("lemonConfig.webhookSecret"),
          webhookSecretPlaceholder: t("lemonConfig.webhookSecretPlaceholder"),
          clearWebhookSecret: t("lemonConfig.clearWebhookSecret"),
          checkoutEnabled: t("lemonConfig.checkoutEnabled"),
          variantPremium: t("lemonConfig.variantPremium"),
          variantPremiumYearly: t("lemonConfig.variantPremiumYearly"),
          variantPro: t("lemonConfig.variantPro"),
          variantProYearly: t("lemonConfig.variantProYearly"),
          variantB2bStarter: t("lemonConfig.variantB2bStarter"),
          variantB2bPro: t("lemonConfig.variantB2bPro"),
          variantB2bBusiness: t("lemonConfig.variantB2bBusiness"),
          status: t("lemonConfig.status"),
          sourceNone: t("lemonConfig.sourceNone"),
          sourceEnv: t("lemonConfig.sourceEnv"),
          sourceDb: t("lemonConfig.sourceDb"),
          save: t("lemonConfig.save"),
          saved: t("lemonConfig.saved"),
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
