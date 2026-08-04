import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnalyticsPageChrome } from "@/features/admin/site-analytics/AnalyticsPageChrome";
import { getCachedSiteAnalytics } from "@/features/admin/site-analytics/cached";
import { MetricPanel, MetricTable } from "@/features/admin/site-analytics/MetricViews";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminAnalyticsVisitorsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "dashboard:read");
  const t = await getTranslations("admin.siteAnalytics");
  const data = await getCachedSiteAnalytics();

  return (
    <AnalyticsPageChrome active="visitors">
      <p className="mb-4 text-sm text-muted">{t("visitorsIntro")}</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <MetricPanel title={t("byCountry")} hint={t("byCountryHint")}>
          <MetricTable
            rows={data.countries}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="country"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byRegion")} hint={t("byRegionHint")}>
          <MetricTable
            rows={data.regions}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="region"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byCity")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.cities}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="city"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byBrowser")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.browsers}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="browser"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byOs")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.operatingSystems}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="os"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byDevice")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.devices}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="device"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byLanguage")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.languages}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="language"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("byScreen")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.screens}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="screen"
            locale={locale}
          />
        </MetricPanel>
      </div>
    </AnalyticsPageChrome>
  );
}
