import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ExpenseAnalytics, ExpenseWithVehicle } from "./service";
import type { CurrencyCode, ExpenseCategory } from "@/lib/db/constants/expenses";
import { CURRENCIES } from "@/lib/db/constants/expenses";
import { formatMoney } from "./currency";
import { ExpenseCharts } from "./ExpenseCharts";
import { ExpenseList } from "./ExpenseList";
import { setDisplayCurrencyAction } from "./actions";
import { PageHeader } from "@/components/ui/PageHeader";
import { Surface } from "@/components/ui/Surface";

type VehicleOption = {
  id: string;
  make: string;
  model: string;
};

type ExpensesDashboardProps = {
  locale: string;
  analytics: ExpenseAnalytics;
  expenses: ExpenseWithVehicle[];
  vehicles: VehicleOption[];
  selectedVehicleId?: string;
  displayCurrency: CurrencyCode;
};

export async function ExpensesDashboard({
  locale,
  analytics,
  expenses,
  vehicles,
  selectedVehicleId,
  displayCurrency,
}: ExpensesDashboardProps) {
  const t = await getTranslations("expenses");

  const metrics = [
    {
      label: t("metrics.monthly"),
      value: formatMoney(analytics.monthlyTotal, displayCurrency, locale),
    },
    {
      label: t("metrics.yearly"),
      value: formatMoney(analytics.yearlyTotal, displayCurrency, locale),
    },
    {
      label: t("metrics.perKm"),
      value:
        analytics.costPerKm != null
          ? `${formatMoney(analytics.costPerKm, displayCurrency, locale)}/${t("perKmUnit")}`
          : "—",
    },
    {
      label: t("metrics.allTime"),
      value: formatMoney(analytics.allTimeTotal, displayCurrency, locale),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow={t("eyebrow")}
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <Link
            href={
              selectedVehicleId
                ? `/app/vehicles/${selectedVehicleId}/expenses/new`
                : "/app/expenses/new"
            }
            className="btn-primary"
          >
            {t("add")}
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/app/expenses"
            className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
              !selectedVehicleId
                ? "bg-steel text-hero-ink"
                : "border border-border/80 text-muted hover:text-foreground"
            }`}
          >
            {t("allVehicles")}
          </Link>
          {vehicles.map((v) => (
            <Link
              key={v.id}
              href={`/app/expenses?vehicle=${v.id}`}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                selectedVehicleId === v.id
                  ? "bg-steel text-hero-ink"
                  : "border border-border/80 text-muted hover:text-foreground"
              }`}
            >
              {v.make} {v.model}
            </Link>
          ))}
        </div>

        <form
          action={setDisplayCurrencyAction}
          className="ml-auto flex flex-wrap items-center gap-2"
        >
          <input type="hidden" name="locale" value={locale} />
          {selectedVehicleId ? (
            <input type="hidden" name="vehicleId" value={selectedVehicleId} />
          ) : null}
          <label htmlFor="displayCurrency" className="text-sm text-muted">
            {t("displayCurrency")}
          </label>
          <select
            id="displayCurrency"
            name="currency"
            defaultValue={displayCurrency}
            className="rounded-lg border border-border/80 bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-lg border border-border/80 px-3 py-2 text-sm font-medium text-foreground hover:border-steel/40"
          >
            {t("applyCurrency")}
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <Surface key={metric.label} padding="sm" className="px-4 py-5">
            <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
              {metric.label}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums text-foreground">
              {metric.value}
            </p>
          </Surface>
        ))}
      </div>

      <div className="mt-8">
        <ExpenseCharts
          monthly={analytics.monthly}
          byCategory={analytics.byCategory}
          currency={displayCurrency}
          locale={locale}
          categoryLabel={(c) => t(`categories.${c}`)}
          monthlyTitle={t("charts.monthly")}
          categoryTitle={t("charts.byCategory")}
          emptyLabel={t("charts.empty")}
        />
      </div>

      {analytics.yearly.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
            {t("charts.yearly")}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {analytics.yearly.map((row) => (
              <li
                key={row.year}
                className="flex items-center justify-between rounded-xl border border-border/80 bg-surface px-4 py-3 text-sm shadow-[var(--shadow-soft)]"
              >
                <span className="text-muted">{row.year}</span>
                <span className="font-semibold tabular-nums text-foreground">
                  {formatMoney(row.total, displayCurrency, locale)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="mb-4 font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
          {t("listTitle")}
        </h2>
        <ExpenseList
          expenses={expenses}
          locale={locale}
          showVehicle={!selectedVehicleId}
          labels={{
            emptyTitle: t("emptyTitle"),
            emptyHint: t("emptyHint"),
            edit: t("edit"),
            delete: t("delete"),
            category: (c: ExpenseCategory) => t(`categories.${c}`),
          }}
        />
      </section>
    </div>
  );
}
