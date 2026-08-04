import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AnalyticsPageChrome } from "@/features/admin/site-analytics/AnalyticsPageChrome";
import { getCachedSiteAnalytics } from "@/features/admin/site-analytics/cached";
import { MetricPanel, MetricTable } from "@/features/admin/site-analytics/MetricViews";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminAnalyticsPagesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "dashboard:read");
  const t = await getTranslations("admin.siteAnalytics");
  const data = await getCachedSiteAnalytics();

  return (
    <AnalyticsPageChrome active="pages">
      <p className="mb-4 text-sm text-muted">{t("pagesIntro")}</p>

      <div className="grid gap-4 lg:grid-cols-2">
        <MetricPanel title={t("topPages")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.topPages}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colPage")}
            valueHeader={t("colViews")}
            type="url"
            locale={locale}
          />
        </MetricPanel>

        <MetricPanel title={t("referrers")} hint={t("visitorsPeriodHint")}>
          <MetricTable
            rows={data.referrers}
            emptyLabel={t("emptyMetrics")}
            nameHeader={t("colName")}
            valueHeader={t("colVisitors")}
            type="referrer"
            locale={locale}
          />
        </MetricPanel>
      </div>
    </AnalyticsPageChrome>
  );
}
