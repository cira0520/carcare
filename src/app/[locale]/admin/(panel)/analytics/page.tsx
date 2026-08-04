import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnalyticsPageChrome } from "@/features/admin/site-analytics/AnalyticsPageChrome";
import { getCachedSiteAnalytics } from "@/features/admin/site-analytics/cached";
import { MetricBars, MetricPanel } from "@/features/admin/site-analytics/MetricViews";
import { AdminStatCard } from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

function pctChange(current: number, previous: number): string | null {
  if (previous <= 0 && current <= 0) return null;
  if (previous <= 0) return "+100%";
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

export default async function AdminSiteAnalyticsOverviewPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "dashboard:read");
  const t = await getTranslations("admin.siteAnalytics");
  const data = await getCachedSiteAnalytics();

  const thisVisitors = data.thisMonth.stats?.visitors ?? 0;
  const lastVisitors = data.lastMonth.stats?.visitors ?? 0;
  const thisViews = data.thisMonth.stats?.pageviews ?? 0;
  const lastViews = data.lastMonth.stats?.pageviews ?? 0;
  const thisVisits = data.thisMonth.stats?.visits ?? 0;
  const thisBounces = data.thisMonth.stats?.bounces ?? 0;
  const bounceRate =
    thisVisits > 0 ? Math.round((thisBounces / thisVisits) * 100) : 0;
  const visitorsDelta = pctChange(thisVisitors, lastVisitors);
  const viewsDelta = pctChange(thisViews, lastViews);

  return (
    <AnalyticsPageChrome active="overview">
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <AdminStatCard
          label={t("thisMonthVisitors")}
          value={thisVisitors}
          hint={
            visitorsDelta
              ? t("vsLastMonth", { delta: visitorsDelta })
              : data.thisMonth.label
          }
        />
        <AdminStatCard
          label={t("thisMonthPageviews")}
          value={thisViews}
          hint={
            viewsDelta
              ? t("vsLastMonth", { delta: viewsDelta })
              : data.thisMonth.label
          }
        />
        <AdminStatCard
          label={t("bounceRate")}
          value={`${bounceRate}%`}
          hint={t("bounceRateHint")}
        />
        <AdminStatCard
          label={t("last30Visitors")}
          value={data.last30Days.stats?.visitors ?? 0}
          hint={t("last30Hint")}
        />
      </section>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <MetricPanel title={t("byCountry")} hint={t("byCountryHint")}>
          <MetricBars
            rows={data.countries.slice(0, 8)}
            emptyLabel={t("emptyMetrics")}
            type="country"
            locale={locale}
          />
        </MetricPanel>
        <MetricPanel title={t("byDevice")} hint={t("visitorsPeriodHint")}>
          <MetricBars
            rows={data.devices}
            emptyLabel={t("emptyMetrics")}
            type="device"
            locale={locale}
          />
        </MetricPanel>
      </div>
    </AnalyticsPageChrome>
  );
}
