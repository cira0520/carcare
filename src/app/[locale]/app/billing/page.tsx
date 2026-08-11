import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getBillingSummary } from "@/features/billing/service";
import { BillingPanel } from "@/features/billing/BillingPanel";
import { NowPaymentsPayPanel } from "@/features/billing/nowpayments/NowPaymentsPayPanel";
import { isNowPaymentsEnabled } from "@/features/billing/nowpayments/config";
import {
  isActiveProviderCheckoutLive,
  isActiveProviderConfigured,
  getPaymentProvider,
} from "@/features/billing/providers";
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
  const [lemonConfigured, lemonCheckoutLive, cryptoEnabled, priceCatalog] =
    await Promise.all([
      isActiveProviderConfigured(),
      isActiveProviderCheckoutLive(),
      Promise.resolve(isNowPaymentsEnabled()),
      resolvePublicPriceCatalog(),
    ]);
  const provider = getPaymentProvider();
  void provider;

  let flash: string | null = null;
  if (sp.success === "1") flash = "success";
  else if (sp.canceled === "1") flash = "canceled";
  else if (sp.error) flash = `error:${sp.error}`;

  const showDevPlan =
    process.env.NODE_ENV === "development" && !lemonCheckoutLive;

  const cryptoPrices = [
    {
      plan: "premium" as const,
      monthlyEur: priceCatalog.b2c.premium.monthlyEur ?? 4.99,
      yearlyEur: priceCatalog.b2c.premium.yearlyEur ?? 47.9,
    },
    {
      plan: "pro" as const,
      monthlyEur: priceCatalog.b2c.pro.monthlyEur ?? 9.99,
      yearlyEur: priceCatalog.b2c.pro.yearlyEur ?? 95.9,
    },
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

      {cryptoEnabled ? (
        <div className="mt-8 max-w-2xl">
          <NowPaymentsPayPanel
            locale={locale}
            prices={cryptoPrices}
            currentPlan={summary.plan}
            yearlyDiscountPercent={priceCatalog.yearlyDiscountPercent}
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
