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
import {
  resolvePublicPriceCatalog,
  yearlyPriceFromMonthly,
} from "@/features/billing/public-prices";
import { DEFAULT_PLAN_PRICES } from "@/features/billing/public-prices-types";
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

  const discount = priceCatalog.yearlyDiscountPercent;
  const premiumMonthly =
    priceCatalog.b2c.premium.monthlyEur ?? DEFAULT_PLAN_PRICES.premium;
  const proMonthly =
    priceCatalog.b2c.pro.monthlyEur ?? DEFAULT_PLAN_PRICES.pro;
  const premiumYearly =
    priceCatalog.b2c.premium.yearlyEur ??
    yearlyPriceFromMonthly(premiumMonthly, discount) ??
    premiumMonthly * 12;
  const proYearly =
    priceCatalog.b2c.pro.yearlyEur ??
    yearlyPriceFromMonthly(proMonthly, discount) ??
    proMonthly * 12;

  const cryptoPrices = [
    {
      plan: "premium" as const,
      monthlyEur: premiumMonthly,
      yearlyEur: premiumYearly,
    },
    {
      plan: "pro" as const,
      monthlyEur: proMonthly,
      yearlyEur: proYearly,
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
            premiumMonthly,
            premiumYearly,
            proMonthly,
            proYearly,
            yearlyDiscountPercent: discount,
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
