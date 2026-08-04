import { getTranslations, setRequestLocale } from "next-intl/server";
import { getSiteAnalyticsSnapshot } from "@/features/admin/site-analytics/service";
import {
  AdminPageHeader,
  AdminStatCard,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

function pctChange(current: number, previous: number): string | null {
  if (previous <= 0 && current <= 0) return null;
  if (previous <= 0) return "+100%";
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

function MetricBars({
  rows,
  emptyLabel,
}: {
  rows: { x: string; y: number }[];
  emptyLabel: string;
}) {
  if (!rows.length) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }
  const max = Math.max(...rows.map((r) => r.y), 1);
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li key={row.x}>
          <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate font-medium text-foreground">{row.x}</span>
            <span className="shrink-0 tabular-nums text-muted">{row.y}</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-border/60">
            <div
              className="h-full rounded-full bg-accent"
              style={{ width: `${Math.max(4, (row.y / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function AdminSiteAnalyticsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin.siteAnalytics");
  const data = await getSiteAnalyticsSnapshot();

  const thisVisitors = data.thisMonth.stats?.visitors ?? 0;
  const lastVisitors = data.lastMonth.stats?.visitors ?? 0;
  const thisViews = data.thisMonth.stats?.pageviews ?? 0;
  const lastViews = data.lastMonth.stats?.pageviews ?? 0;
  const visitorsDelta = pctChange(thisVisitors, lastVisitors);
  const viewsDelta = pctChange(thisViews, lastViews);

  return (
    <div className="max-w-5xl">
      <AdminPageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          data.dashboardUrl ? (
            <a
              href={data.dashboardUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-sm"
            >
              {t("openUmami")}
            </a>
          ) : null
        }
      />

      {data.error === "not_configured" ? (
        <div className="dash-card rounded-xl p-5 text-sm leading-relaxed text-muted">
          <p className="font-medium text-foreground">{t("setupTitle")}</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>{t("setup1")}</li>
            <li>{t("setup2")}</li>
            <li>{t("setup3")}</li>
            <li>{t("setup4")}</li>
          </ol>
        </div>
      ) : null}

      {data.error === "auth_missing" ? (
        <div className="dash-card rounded-xl p-5 text-sm leading-relaxed text-muted">
          <p className="font-medium text-foreground">{t("authTitle")}</p>
          <p className="mt-2">{t("authHint")}</p>
          {data.dashboardUrl ? (
            <p className="mt-3">
              <a
                href={data.dashboardUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-accent hover:underline"
              >
                {t("openUmami")}
              </a>
            </p>
          ) : null}
        </div>
      ) : null}

      {data.error === "api_failed" ? (
        <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-foreground">
          {t("apiFailed")}
        </div>
      ) : null}

      {!data.error || data.error === "api_failed" ? (
        <>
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
              label={t("lastMonthVisitors")}
              value={lastVisitors}
              hint={data.lastMonth.label}
            />
            <AdminStatCard
              label={t("last30Visitors")}
              value={data.last30Days.stats?.visitors ?? 0}
              hint={t("last30Hint")}
            />
          </section>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <section className="dash-card rounded-xl p-4">
              <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
                {t("byCountry")}
              </h2>
              <p className="mt-1 text-xs text-muted">{t("byCountryHint")}</p>
              <div className="mt-4">
                <MetricBars rows={data.countries} emptyLabel={t("emptyMetrics")} />
              </div>
            </section>

            <section className="dash-card rounded-xl p-4">
              <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
                {t("byRegion")}
              </h2>
              <p className="mt-1 text-xs text-muted">{t("byRegionHint")}</p>
              <div className="mt-4">
                <MetricBars rows={data.regions} emptyLabel={t("emptyMetrics")} />
              </div>
            </section>

            <section className="dash-card rounded-xl p-4">
              <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
                {t("topPages")}
              </h2>
              <div className="mt-4">
                <MetricBars rows={data.topPages} emptyLabel={t("emptyMetrics")} />
              </div>
            </section>

            <section className="dash-card rounded-xl p-4">
              <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
                {t("referrers")}
              </h2>
              <div className="mt-4">
                <MetricBars rows={data.referrers} emptyLabel={t("emptyMetrics")} />
              </div>
            </section>
          </div>
        </>
      ) : null}
    </div>
  );
}
