import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PageHeader } from "@/components/ui/PageHeader";
import { toBcp47 } from "@/lib/i18n/locale";
import { deleteFuelLogAction } from "./actions";
import type { FuelLogView, FuelSummary } from "./consumption";

type VehicleOption = { id: string; make: string; model: string };

type FuelDashboardProps = {
  locale: string;
  logs: FuelLogView[];
  summary: FuelSummary;
  vehicles: VehicleOption[];
  selectedVehicleId?: string;
};

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="dash-card rounded-xl p-4">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
        {label}
      </p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export async function FuelDashboard({
  locale,
  logs,
  summary,
  vehicles,
  selectedVehicleId,
}: FuelDashboardProps) {
  const t = await getTranslations("fuel");
  const bcp47 = toBcp47(locale);

  const number = (value: number, digits = 2) =>
    value.toLocaleString(bcp47, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const money = (value: number, digits = 2) =>
    value.toLocaleString(bcp47, {
      style: "currency",
      currency: summary.currency || "EUR",
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
  const dash = "—";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PageHeader title={t("title")} subtitle={t("subtitle")} />
        <Link href="/app/fuel/new" className="btn-primary shrink-0">
          {t("add")}
        </Link>
      </div>

      {vehicles.length > 1 ? (
        <nav className="mt-2 flex flex-wrap gap-2" aria-label={t("filter")}>
          <Link
            href="/app/fuel"
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              selectedVehicleId
                ? "border-border text-muted hover:text-foreground"
                : "border-accent bg-accent/10 text-accent"
            }`}
          >
            {t("allVehicles")}
          </Link>
          {vehicles.map((v) => (
            <Link
              key={v.id}
              href={`/app/fuel?vehicle=${v.id}`}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                selectedVehicleId === v.id
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-muted hover:text-foreground"
              }`}
            >
              {v.make} {v.model}
            </Link>
          ))}
        </nav>
      ) : null}

      <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label={t("stats.avgConsumption")}
          value={
            summary.avgConsumptionL100 === null
              ? dash
              : `${number(summary.avgConsumptionL100)} L`
          }
          hint={
            summary.avgConsumptionL100 === null
              ? t("stats.needTwoFullTanks")
              : t("stats.per100km")
          }
        />
        <StatCard
          label={t("stats.costPerKm")}
          value={summary.avgCostPerKm === null ? dash : money(summary.avgCostPerKm, 3)}
          hint={t("stats.measuredOnly")}
        />
        <StatCard
          label={t("stats.totalFuel")}
          value={`${number(summary.totalLiters)} L`}
          hint={t("stats.entries", { count: summary.entries })}
        />
        <StatCard
          label={t("stats.totalCost")}
          value={money(summary.totalCost)}
          hint={
            summary.avgPricePerLiter === null
              ? undefined
              : t("stats.avgPrice", {
                  price: money(summary.avgPricePerLiter, 3),
                })
          }
        />
      </section>

      {summary.bestConsumptionL100 !== null &&
      summary.worstConsumptionL100 !== null ? (
        <p className="mt-3 text-sm text-muted">
          {t("stats.range", {
            best: number(summary.bestConsumptionL100),
            worst: number(summary.worstConsumptionL100),
          })}
        </p>
      ) : null}

      <section className="mt-8">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
          {t("logTitle")}
        </h2>

        {logs.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
            <p className="font-medium text-foreground">{t("emptyTitle")}</p>
            <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
            <Link href="/app/fuel/new" className="btn-primary mt-6">
              {t("add")}
            </Link>
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto dash-card rounded-xl">
            <table className="w-full min-w-[46rem] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs tracking-wide text-muted uppercase">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {t("table.date")}
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    {t("table.odometer")}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    {t("table.liters")}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    {t("table.cost")}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    {t("table.consumption")}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    <span className="sr-only">{t("table.actions")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-foreground">
                      {new Intl.DateTimeFormat(bcp47, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      }).format(new Date(log.filledAt))}
                      {log.station ? (
                        <span className="mt-0.5 block text-xs text-muted">
                          {log.station}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums text-muted">
                      {log.odometerKm.toLocaleString(bcp47)} km
                      {log.distanceKm !== null ? (
                        <span className="mt-0.5 block text-xs text-muted">
                          +{log.distanceKm.toLocaleString(bcp47)} km
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-foreground">
                      {number(log.liters)}
                      {!log.isFullTank ? (
                        <span className="mt-0.5 block text-xs text-muted">
                          {t("table.partial")}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-foreground">
                      {log.totalCost.toLocaleString(bcp47, {
                        style: "currency",
                        currency: log.currency || "EUR",
                      })}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {log.consumptionL100 === null ? (
                        <span className="text-muted">{dash}</span>
                      ) : (
                        <span className="font-semibold text-foreground">
                          {number(log.consumptionL100)} L
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/app/fuel/${log.id}/edit`}
                          className="rounded border border-border px-2.5 py-1.5 text-xs font-medium text-foreground hover:border-accent/40"
                        >
                          {t("edit")}
                        </Link>
                        <form action={deleteFuelLogAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="fuelLogId" value={log.id} />
                          <button
                            type="submit"
                            className="rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                          >
                            {t("delete")}
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
