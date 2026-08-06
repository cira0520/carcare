import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { workshopBillingSummary } from "@/features/workshop/billing/service";
import {
  createWorkshopCheckoutAction,
  createWorkshopPortalAction,
  setWorkshopDevPlanAction,
} from "@/features/workshop/billing/actions";
import { isActiveProviderConfigured } from "@/features/billing/providers";
import { resolveAllWorkshopPlans } from "@/features/billing/plan-catalog";
import { Link } from "@/i18n/navigation";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    success?: string;
    canceled?: string;
    error?: string;
  }>;
};

export default async function WorkshopBillingPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const summary = await workshopBillingSummary(access.workshop);
  const providerConfigured = await isActiveProviderConfigured();
  const showDev =
    process.env.NODE_ENV === "development" && !providerConfigured;
  const workshopPlans = await resolveAllWorkshopPlans();

  let flash: string | null = null;
  if (sp.success === "1") flash = t("billing.flash.success");
  else if (sp.canceled === "1") flash = t("billing.flash.canceled");
  else if (sp.error) flash = t(`billing.errors.${sp.error}` as "billing.errors.checkout_failed");

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("billing.title")}
      </h1>
      <p className="mt-2 text-muted">{t("billing.subtitle")}</p>
      <p className="mt-2 text-sm">
        <Link href="/workshop/settings" className="text-accent hover:underline">
          {t("settings.title")}
        </Link>
      </p>

      {flash ? (
        <p className="mt-4 text-sm text-accent" role="status">
          {flash}
        </p>
      ) : null}

      <div className="mt-8 border-b border-border pb-4">
        <p className="text-xs font-semibold tracking-wide text-muted uppercase">
          {t("billing.currentPlan")}
        </p>
        <p className="mt-1 text-2xl font-semibold capitalize">{summary.plan}</p>
        {summary.entitlements.priceEur != null ? (
          <p className="text-sm text-muted">
            {t("billing.priceLine", { price: summary.entitlements.priceEur })}
          </p>
        ) : (
          <p className="text-sm text-muted">{t("billing.enterprise")}</p>
        )}
        {summary.stripeSubscriptionStatus ? (
          <p className="mt-1 text-sm text-muted">
            {t("billing.status", { status: summary.stripeSubscriptionStatus })}
          </p>
        ) : null}
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {(["starter", "professional", "business"] as const).map((plan) => {
          const e = workshopPlans[plan];
          return (
            <div key={plan} className="border-b border-border pb-4 md:border-0">
              <h2 className="text-lg font-semibold">
                {t(`billing.planNames.${plan}`)}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {t("billing.priceLine", { price: e.priceEur ?? 0 })}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                <li>
                  {t("billing.users", {
                    max: e.maxUsers ?? "∞",
                  })}
                </li>
                <li>{t("billing.ai", { count: e.aiMonthly })}</li>
              </ul>
              {providerConfigured ? (
                <form action={createWorkshopCheckoutAction} className="mt-4">
                  <input type="hidden" name="locale" value={locale} />
                  <input
                    type="hidden"
                    name="workshopId"
                    value={access.workshop.id}
                  />
                  <input type="hidden" name="plan" value={plan} />
                  <button
                    type="submit"
                    className="btn-primary"
                  >
                    {t("billing.subscribe")}
                  </button>
                </form>
              ) : null}
            </div>
          );
        })}
      </div>

      <p className="mt-8 text-sm text-muted">{t("billing.enterpriseCta")}</p>

      {!providerConfigured ? (
        <p className="mt-4 text-sm text-muted">{t("billing.stripeNotConfigured")}</p>
      ) : summary.stripeCustomerId ? (
        <form action={createWorkshopPortalAction} className="mt-6">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <button
            type="submit"
            className="text-sm font-medium text-accent hover:underline"
          >
            {t("billing.manage")}
          </button>
        </form>
      ) : null}

      {showDev ? (
        <form action={setWorkshopDevPlanAction} className="mt-10 flex max-w-md gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <select
            name="plan"
            defaultValue={summary.plan}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="starter">starter</option>
            <option value="professional">professional</option>
            <option value="business">business</option>
            <option value="enterprise">enterprise</option>
          </select>
          <button
            type="submit"
            className="rounded border border-border px-3 py-2 text-sm"
          >
            {t("billing.devPlanSave")}
          </button>
        </form>
      ) : null}
    </div>
  );
}
