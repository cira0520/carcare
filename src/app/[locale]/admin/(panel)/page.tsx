import { getTranslations, setRequestLocale } from "next-intl/server";
import { getAdminDashboardMetrics } from "@/features/admin/metrics";
import {
  AdminPageHeader,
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

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          {t("sectionUsers")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <AdminStatCard label={t("metric.usersTotal")} value={m.users.total} />
          <AdminStatCard label={t("metric.usersActive")} value={m.users.active} />
          <AdminStatCard label={t("metric.usersToday")} value={m.users.today} />
          <AdminStatCard label={t("metric.usersWeek")} value={m.users.week} />
          <AdminStatCard label={t("metric.usersMonth")} value={m.users.month} />
          <AdminStatCard
            label={t("metric.active30d")}
            value={m.users.active30d}
          />
        </div>
      </section>

      <section className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="mb-3 text-sm font-semibold">{t("chartUserGrowth")}</h3>
          <SimpleBars
            data={m.charts.userGrowth.map((d: { day: string; count: number }) => ({
              label: d.day,
              value: d.count,
            }))}
          />
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="mb-3 text-sm font-semibold">{t("chartByCountry")}</h3>
          <SimpleBars
            data={m.users.byCountry.map((d: { country: string; count: number }) => ({
              label: d.country,
              value: d.count,
            }))}
          />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">{t("sectionVehicles")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard
            label={t("metric.vehiclesTotal")}
            value={m.vehicles.total}
          />
          <AdminStatCard
            label={t("metric.avgKm")}
            value={m.vehicles.avgKm.toLocaleString()}
          />
        </div>
        <div className="mt-4 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-surface p-4">
            <h3 className="mb-3 text-sm font-semibold">{t("topMakes")}</h3>
            <SimpleBars
              data={m.vehicles.topMakes.map((d: { make: string; count: number }) => ({
                label: d.make,
                value: d.count,
              }))}
            />
          </div>
          <div className="rounded-xl border border-border bg-surface p-4">
            <h3 className="mb-3 text-sm font-semibold">{t("topModels")}</h3>
            <SimpleBars
              data={m.vehicles.topModels.map(
                (d: { make: string; model: string; count: number }) => ({
                label: `${d.make} ${d.model}`,
                value: d.count,
              }),
              )}
            />
          </div>
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">{t("sectionB2b")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <AdminStatCard label={t("metric.workshops")} value={m.b2b.total} />
          <AdminStatCard label={t("metric.workshopsActive")} value={m.b2b.active} />
          <AdminStatCard label={t("metric.employees")} value={m.b2b.employees} />
          <AdminStatCard label={t("metric.records")} value={m.b2b.serviceRecords} />
          <AdminStatCard
            label={t("metric.completed")}
            value={m.b2b.completedRepairs}
          />
        </div>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold">{t("sectionFinance")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AdminStatCard label="MRR" value={`€${m.finance.mrr}`} />
          <AdminStatCard label="ARR" value={`€${m.finance.arr}`} />
          <AdminStatCard
            label={t("metric.activeSubs")}
            value={m.finance.activeSubscriptions}
          />
          <AdminStatCard
            label={t("metric.conversion")}
            value={`${m.finance.conversionRate}%`}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold">{t("sectionAi")}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <AdminStatCard
            label={t("metric.aiMonth")}
            value={m.ai.monthCalls}
          />
          <AdminStatCard label={t("metric.aiAvg")} value={m.ai.avgPerUser} />
          <AdminStatCard
            label={t("metric.aiCost")}
            value={`€${m.ai.estimatedCostEur}`}
          />
        </div>
      </section>
    </div>
  );
}
