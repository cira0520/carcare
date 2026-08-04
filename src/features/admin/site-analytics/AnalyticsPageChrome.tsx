import { getTranslations } from "next-intl/server";
import { AnalyticsTabs, type AnalyticsTab } from "./AnalyticsTabs";
import { getCachedSiteAnalytics } from "./cached";
import { AdminPageHeader } from "@/features/admin/ui";

export async function AnalyticsPageChrome({
  active,
  children,
}: {
  active: AnalyticsTab;
  children: React.ReactNode;
}) {
  const t = await getTranslations("admin.siteAnalytics");
  const data = await getCachedSiteAnalytics();

  const tabs = [
    {
      id: "overview" as const,
      label: t("tabOverview"),
      href: "/admin/analytics",
    },
    {
      id: "visitors" as const,
      label: t("tabVisitors"),
      href: "/admin/analytics/visitors",
    },
    {
      id: "pages" as const,
      label: t("tabPages"),
      href: "/admin/analytics/pages",
    },
  ];

  return (
    <div className="max-w-5xl">
      <AdminPageHeader
        title={t("title")}
        description={t("subtitle")}
        actions={
          data.dashboardUrl || data.visitorsUrl ? (
            <div className="flex flex-wrap gap-2">
              {data.visitorsUrl ? (
                <a
                  href={data.visitorsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost text-sm"
                >
                  {t("openUmamiVisitors")}
                </a>
              ) : null}
              {data.dashboardUrl ? (
                <a
                  href={data.dashboardUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost text-sm"
                >
                  {t("openUmami")}
                </a>
              ) : null}
            </div>
          ) : null
        }
      />

      <AnalyticsTabs tabs={tabs} active={active} />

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

      {!data.error || data.error === "api_failed" ? children : null}
    </div>
  );
}
