import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ExpenseAnalytics, ExpenseWithVehicle } from "./service";
import type { CurrencyCode, ExpenseCategory } from "@/lib/db/constants/expenses";
import { CURRENCIES } from "@/lib/db/constants/expenses";
import { formatMoney } from "./currency";
import { ExpenseCharts } from "./ExpenseCharts";
import { ExpenseList } from "./ExpenseList";
import { setDisplayCurrencyAction } from "./actions";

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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h1>
          <p className="mt-2 max-w-xl text-muted">{t("subtitle")}</p>
        </div>
        <Link
          href={
            selectedVehicleId
              ? `/app/vehicles/${selectedVehicleId}/expenses/new`
              : "/app/expenses/new"
          }
          className="rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          {t("add")}
        </Link>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          <Link
            href="/app/expenses"
            className={`rounded px-3 py-1.5 text-sm ${
              !selectedVehicleId
                ? "bg-steel text-hero-ink"
                : "border border-border text-muted hover:text-foreground"
            }`}
          >
            {t("allVehicles")}
          </Link>
          {vehicles.map((v) => (
            <Link
              key={v.id}
              href={`/app/expenses?vehicle=${v.id}`}
              className={`rounded px-3 py-1.5 text-sm ${
                selectedVehicleId === v.id
                  ? "bg-steel text-hero-ink"
                  : "border border-border text-muted hover:text-foreground"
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
            className="rounded border border-border bg-surface px-3 py-2 text-sm outline-none focus:border-accent"
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded border border-border px-3 py-2 text-sm font-medium text-foreground hover:border-steel/40"
          >
            {t("applyCurrency")}
          </button>
        </form>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-border bg-surface px-4 py-5"
          >
            <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">
              {metric.label}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums text-foreground">
              {metric.value}
            </p>
          </div>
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
                className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-3 text-sm"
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
