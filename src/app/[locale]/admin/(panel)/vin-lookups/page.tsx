import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getVinLookupStats } from "@/features/vin";
import {
  AdminPageHeader,
  AdminPanel,
  AdminStatCard,
  SimpleBars,
} from "@/features/admin/ui";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminVinLookupsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "vehicles:read");
  const t = await getTranslations("admin");
  const stats = await getVinLookupStats();

  return (
    <div>
      <AdminPageHeader
        title={t("vinLookupsTitle")}
        description={t("vinLookupsSubtitle")}
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard label={t("vinLookups.total")} value={stats.total} />
        <AdminStatCard label={t("vinLookups.success")} value={stats.success} />
        <AdminStatCard label={t("vinLookups.failed")} value={stats.failed} />
        <AdminStatCard label={t("vinLookups.last24h")} value={stats.last24h} />
      </div>

      <div className="mb-6 grid gap-5 lg:grid-cols-2">
        <AdminPanel title={t("vinLookups.byProvider")}>
          {stats.byProvider.length === 0 ? (
            <p className="text-sm text-muted">{t("vinLookups.empty")}</p>
          ) : (
            <SimpleBars
              data={stats.byProvider.map((d) => ({
                label: d.provider,
                value: d.count,
              }))}
            />
          )}
        </AdminPanel>
      </div>

      <AdminPanel title={t("vinLookups.recent")}>
        {stats.recent.length === 0 ? (
          <p className="text-sm text-muted">{t("vinLookups.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs tracking-wide text-muted uppercase">
                <tr className="border-b border-border">
                  <th className="py-2 pr-3 font-semibold">{t("vinLookups.colWhen")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("vinLookups.colVin")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("vinLookups.colResult")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("vinLookups.colVehicle")}</th>
                  <th className="py-2 pr-3 font-semibold">{t("vinLookups.colProvider")}</th>
                  <th className="py-2 font-semibold">{t("vinLookups.colMs")}</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map((row) => (
                  <tr key={row.id} className="border-b border-border/60">
                    <td className="py-2.5 pr-3 text-muted whitespace-nowrap">
                      {row.createdAt.toISOString().slice(0, 19).replace("T", " ")}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs tracking-wide">
                      {row.vin}
                    </td>
                    <td className="py-2.5 pr-3">
                      {row.success ? (
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {t("vinLookups.ok")}
                        </span>
                      ) : (
                        <span className="text-red-600">
                          {row.errorCode || t("vinLookups.fail")}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 text-muted">
                      {[row.make, row.model, row.year].filter(Boolean).join(" ") ||
                        "—"}
                    </td>
                    <td className="py-2.5 pr-3">{row.provider}</td>
                    <td className="py-2.5 text-muted">
                      {row.durationMs != null ? `${row.durationMs}ms` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>
    </div>
  );
}
