import { getTranslations, setRequestLocale } from "next-intl/server";
import { and, desc, isNull, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { vehicles } from "@/lib/db/schema/vehicles";
import {
  AdminPageHeader,
  AdminStatCard,
  SimpleBars,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminVehiclesPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("admin");
  const db = await getDb();

  const [totals] = await db
    .select({
      total: sql<number>`count(*)::int`,
      avgKm: sql<number>`coalesce(avg(${vehicles.currentKm}),0)::int`,
    })
    .from(vehicles)
    .where(isNull(vehicles.archivedAt));

  const byYear = await db
    .select({
      year: vehicles.year,
      count: sql<number>`count(*)::int`,
    })
    .from(vehicles)
    .where(and(isNull(vehicles.archivedAt)))
    .groupBy(vehicles.year)
    .orderBy(desc(sql`count(*)`))
    .limit(12);

  const byMake = await db
    .select({
      make: vehicles.make,
      count: sql<number>`count(*)::int`,
    })
    .from(vehicles)
    .where(isNull(vehicles.archivedAt))
    .groupBy(vehicles.make)
    .orderBy(desc(sql`count(*)`))
    .limit(15);

  return (
    <div>
      <AdminPageHeader
        title={t("vehiclesTitle")}
        description={t("vehiclesSubtitle")}
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-2">
        <AdminStatCard label={t("metric.vehiclesTotal")} value={totals?.total ?? 0} />
        <AdminStatCard
          label={t("metric.avgKm")}
          value={(totals?.avgKm ?? 0).toLocaleString()}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="mb-3 text-sm font-semibold">{t("topMakes")}</h3>
          <SimpleBars
            data={byMake.map((d: { make: string; count: number }) => ({
              label: d.make,
              value: d.count,
            }))}
          />
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="mb-3 text-sm font-semibold">Years</h3>
          <SimpleBars
            data={byYear.map((d: { year: number | null; count: number }) => ({
              label: String(d.year ?? "—"),
              value: d.count,
            }))}
          />
        </div>
      </div>
    </div>
  );
}
