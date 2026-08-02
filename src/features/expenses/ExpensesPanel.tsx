import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Expense } from "@/lib/db/schema";
import type { ExpenseCategory } from "@/lib/db/schema/expenses";
import { ExpenseList } from "./ExpenseList";
import type { ExpenseWithVehicle } from "./service";

type ExpensesPanelProps = {
  vehicleId: string;
  vehicleMake: string;
  vehicleModel: string;
  expenses: Expense[];
  locale: string;
};

export async function ExpensesPanel({
  vehicleId,
  vehicleMake,
  vehicleModel,
  expenses,
  locale,
}: ExpensesPanelProps) {
  const t = await getTranslations("expenses");

  const rows: ExpenseWithVehicle[] = expenses.map((item) => ({
    ...item,
    vehicleMake,
    vehicleModel,
  }));

  return (
    <section className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {t("panelTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("panelSubtitle")}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/app/expenses?vehicle=${vehicleId}`}
            className="rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40"
          >
            {t("viewAnalytics")}
          </Link>
          <Link
            href={`/app/vehicles/${vehicleId}/expenses/new`}
            className="rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink transition hover:brightness-125"
          >
            {t("add")}
          </Link>
        </div>
      </div>

      <ExpenseList
        expenses={rows.slice(0, 8)}
        locale={locale}
        showVehicle={false}
        returnTo="vehicle"
        labels={{
          emptyTitle: t("emptyTitle"),
          emptyHint: t("emptyHint"),
          edit: t("edit"),
          delete: t("delete"),
          category: (c: ExpenseCategory) => t(`categories.${c}`),
        }}
      />
    </section>
  );
}
