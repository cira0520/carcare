import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import {
  AdminPageHeader,
  AdminPanel,
  AdminQuickLink,
  AdminStatCard,
  SimpleBars,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminDashboardPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const m = await getAdminDashboardMetrics();

  return (
    <div>
      <AdminPageHeader
        title={t("dashboardTitle")}
        description={t("dashboardSubtitle")}
      />

      <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <AdminStatCard
          label={t("metric.usersTotal")}
          value={m.users.total}
          href="/admin/users"
        />
        <AdminStatCard
          label={t("metric.active30d")}
          value={m.users.active30d}
          href="/admin/users"
        />
        <AdminStatCard
          label={t("metric.workshops")}
          value={m.b2b.total}
          href="/admin/workshops"
        />
        <AdminStatCard
          label="MRR"
          value={`€${m.finance.mrr}`}
          href="/admin/billing"
        />
        <AdminStatCard
          label={t("metric.aiMonth")}
          value={m.ai.monthCalls}
          href="/admin/ai"
        />
      </section>

      <section className="mb-8 grid gap-5 lg:grid-cols-2">
        <AdminPanel title={t("chartUserGrowth")}>
          <SimpleBars
            data={m.charts.userGrowth.map(
              (d: { day: string; count: number }) => ({
                label: d.day,
                value: d.count,
              }),
            )}
          />
        </AdminPanel>
        <AdminPanel title={t("chartByCountry")}>
          <SimpleBars
            data={m.users.byCountry.map(
              (d: { country: string; count: number }) => ({
                label: d.country,
                value: d.count,
              }),
            )}
          />
        </AdminPanel>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          {t("quickLinks")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AdminQuickLink href="/admin/users" label={t("nav.users")} />
          <AdminQuickLink href="/admin/workshops" label={t("nav.workshops")} />
          <AdminQuickLink href="/admin/billing" label={t("nav.billing")} />
          <AdminQuickLink href="/admin/ai" label={t("nav.ai")} />
        </div>
      </section>
    </div>
  );
}
