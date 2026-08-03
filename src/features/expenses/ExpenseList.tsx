import { Link } from "@/i18n/navigation";
import type { ExpenseWithVehicle } from "./service";
import { deleteExpenseAction } from "./actions";
import { formatMoney, isCurrency } from "./currency";
import type { ExpenseCategory } from "@/lib/db/schema/expenses";
import { toBcp47 } from "@/lib/i18n/locale";

type ExpenseListProps = {
  expenses: ExpenseWithVehicle[];
  locale: string;
  showVehicle?: boolean;
  returnTo?: "expenses" | "vehicle";
  labels: {
    emptyTitle: string;
    emptyHint: string;
    edit: string;
    delete: string;
    category: (c: ExpenseCategory) => string;
  };
};

export function ExpenseList({
  expenses,
  locale,
  showVehicle = true,
  returnTo = "expenses",
  labels,
}: ExpenseListProps) {
  if (expenses.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
        <p className="font-medium text-foreground">{labels.emptyTitle}</p>
        <p className="mt-2 text-sm text-muted">{labels.emptyHint}</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-border overflow-hidden dash-card rounded-xl">
      {expenses.map((item) => {
        const currency = isCurrency(item.currency) ? item.currency : "EUR";
        const category = item.category as ExpenseCategory;
        const date = new Intl.DateTimeFormat(
          toBcp47(locale),
          { day: "numeric", month: "short", year: "numeric" },
        ).format(new Date(item.spentAt));

        return (
          <li
            key={item.id}
            className="flex flex-wrap items-center gap-3 px-4 py-3 md:px-5"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-foreground">
                {labels.category(category)}
                {showVehicle ? (
                  <span className="font-normal text-muted">
                    {" "}
                    · {item.vehicleMake} {item.vehicleModel}
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {date}
                {item.note ? ` · ${item.note}` : ""}
              </p>
            </div>
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {formatMoney(Number(item.amount), currency, locale)}
            </p>
            <div className="flex items-center gap-2">
              <Link
                href={`/app/expenses/${item.id}/edit`}
                className="rounded border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-steel/40"
              >
                {labels.edit}
              </Link>
              <form action={deleteExpenseAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="expenseId" value={item.id} />
                <input type="hidden" name="vehicleId" value={item.vehicleId} />
                <input type="hidden" name="returnTo" value={returnTo} />
                <button
                  type="submit"
                  className="rounded border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                >
                  {labels.delete}
                </button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
