import type { CategoryBucket, MonthlyBucket } from "./service";
import type { CurrencyCode, ExpenseCategory } from "@/lib/db/schema/expenses";
import { formatMoney } from "./currency";

type ExpenseChartsProps = {
  monthly: MonthlyBucket[];
  byCategory: CategoryBucket[];
  currency: CurrencyCode;
  locale: string;
  categoryLabel: (category: ExpenseCategory) => string;
  monthlyTitle: string;
  categoryTitle: string;
  emptyLabel: string;
};

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  fuel: "#0f7a62",
  service: "#2a3441",
  parts: "#3d7ea6",
  registration: "#b45309",
  insurance: "#7c3aed",
  tires: "#be123c",
};

export function ExpenseCharts({
  monthly,
  byCategory,
  currency,
  locale,
  categoryLabel,
  monthlyTitle,
  categoryTitle,
  emptyLabel,
}: ExpenseChartsProps) {
  const maxMonthly = Math.max(...monthly.map((m) => m.total), 0);
  const categoryTotal = byCategory.reduce((s, c) => s + c.total, 0);
  const activeCategories = byCategory.filter((c) => c.total > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-border bg-surface p-5">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
          {monthlyTitle}
        </h3>
        {maxMonthly <= 0 ? (
          <p className="mt-8 text-center text-sm text-muted">{emptyLabel}</p>
        ) : (
          <div className="mt-6 flex h-48 items-end gap-1.5 sm:gap-2">
            {monthly.map((bucket) => {
              const height =
                maxMonthly > 0
                  ? Math.max(4, (bucket.total / maxMonthly) * 100)
                  : 0;
              return (
                <div
                  key={bucket.key}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2"
                  title={`${bucket.label}: ${formatMoney(bucket.total, currency, locale)}`}
                >
                  <div className="flex h-36 w-full items-end justify-center">
                    <div
                      className="w-full max-w-[2rem] rounded-t bg-accent/85 transition-[height]"
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className="w-full truncate text-center text-[10px] text-muted sm:text-xs">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-surface p-5">
        <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
          {categoryTitle}
        </h3>
        {categoryTotal <= 0 ? (
          <p className="mt-8 text-center text-sm text-muted">{emptyLabel}</p>
        ) : (
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
            <Donut
              slices={activeCategories.map((c) => ({
                value: c.total,
                color: CATEGORY_COLORS[c.category],
              }))}
            />
            <ul className="flex-1 space-y-2.5">
              {byCategory.map((bucket) => {
                const pct =
                  categoryTotal > 0
                    ? Math.round((bucket.total / categoryTotal) * 100)
                    : 0;
                return (
                  <li
                    key={bucket.category}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{
                          background: CATEGORY_COLORS[bucket.category],
                        }}
                      />
                      <span className="truncate text-foreground">
                        {categoryLabel(bucket.category)}
                      </span>
                    </span>
                    <span className="shrink-0 tabular-nums text-muted">
                      {formatMoney(bucket.total, currency, locale)}
                      <span className="ml-2 text-xs">({pct}%)</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}

function Donut({
  slices,
}: {
  slices: { value: number; color: string }[];
}) {
  const size = 140;
  const stroke = 22;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;

  let offset = 0;
  const arcs = slices.map((slice) => {
    const length = (slice.value / total) * circumference;
    const arc = {
      color: slice.color,
      dash: `${length} ${circumference - length}`,
      offset,
    };
    offset -= length;
    return arc;
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto shrink-0"
      aria-hidden
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--border)"
        strokeWidth={stroke}
      />
      {arcs.map((arc, i) => (
        <circle
          key={i}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={arc.color}
          strokeWidth={stroke}
          strokeDasharray={arc.dash}
          strokeDashoffset={arc.offset}
          strokeLinecap="butt"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      ))}
    </svg>
  );
}
