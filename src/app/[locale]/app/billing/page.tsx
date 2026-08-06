import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getBillingSummary } from "@/features/billing/service";
import { BillingPanel } from "@/features/billing/BillingPanel";
import { CryptoPayPanel } from "@/features/billing/CryptoPayPanel";
import { resolveCryptoWalletConfig } from "@/features/billing/crypto-wallet";
import {
  isActiveProviderCheckoutLive,
  isActiveProviderConfigured,
  getPaymentProvider,
} from "@/features/billing/providers";
import { resolveUserPlanEntitlements } from "@/features/billing/plan-catalog";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import { DevPlanForm } from "@/features/billing/DevPlanForm";
import { PageHeader } from "@/components/ui/PageHeader";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    success?: string;
    canceled?: string;
    error?: string;
    plan?: string;
  }>;
};

export default async function BillingPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const t = await getTranslations("billing");
  const summary = await getBillingSummary(user.id);
  const [lemonConfigured, lemonCheckoutLive, cryptoConfig] = await Promise.all([
    isActiveProviderConfigured(),
    isActiveProviderCheckoutLive(),
    resolveCryptoWalletConfig(),
  ]);
  const provider = getPaymentProvider();
  void provider;

  let flash: string | null = null;
  if (sp.success === "1") flash = "success";
  else if (sp.canceled === "1") flash = "canceled";
  else if (sp.error) flash = `error:${sp.error}`;

  const showDevPlan =
    process.env.NODE_ENV === "development" && !lemonCheckoutLive;

  const [premiumEnt, proEnt, priceCatalog] = await Promise.all([
    resolveUserPlanEntitlements("premium"),
    resolveUserPlanEntitlements("pro"),
    resolvePublicPriceCatalog(),
  ]);
  const cryptoPrices = [
    { plan: "premium" as const, priceEur: premiumEnt.priceEur ?? 4.99 },
    { plan: "pro" as const, priceEur: proEnt.priceEur ?? 9.99 },
  ];

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />

      <div>
        <BillingPanel
          locale={locale}
          summary={summary}
          lemonConfigured={lemonConfigured}
          lemonCheckoutLive={lemonCheckoutLive}
          flash={flash}
          planPrices={{
            premiumMonthly: priceCatalog.b2c.premium.monthlyEur ?? 4.99,
            premiumYearly: priceCatalog.b2c.premium.yearlyEur ?? 47.9,
            proMonthly: priceCatalog.b2c.pro.monthlyEur ?? 9.99,
            proYearly: priceCatalog.b2c.pro.yearlyEur ?? 95.9,
            yearlyDiscountPercent: priceCatalog.yearlyDiscountPercent,
          }}
        />
      </div>

      {cryptoConfig.enabled ? (
        <div className="mt-8 max-w-2xl">
          <CryptoPayPanel
            config={cryptoConfig}
            userEmail={user.email}
            prices={cryptoPrices}
            currentPlan={summary.plan}
          />
        </div>
      ) : null}

      {showDevPlan ? (
        <div className="mt-10 max-w-md">
          <DevPlanForm locale={locale} currentPlan={summary.plan} />
        </div>
      ) : null}
    </div>
  );
}
