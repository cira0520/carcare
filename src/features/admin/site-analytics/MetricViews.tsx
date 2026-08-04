import { formatMetricLabel } from "./labels";
import type { UmamiMetricRow } from "./umami-client";

type MetricKind =
  | "browser"
  | "os"
  | "device"
  | "country"
  | "region"
  | "city"
  | "language"
  | "screen"
  | "url"
  | "referrer";

export function MetricBars({
  rows,
  emptyLabel,
  type,
  locale = "en",
}: {
  rows: UmamiMetricRow[];
  emptyLabel: string;
  type?: MetricKind;
  locale?: string;
}) {
  if (!rows.length) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }
  const max = Math.max(...rows.map((r) => r.y), 1);
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => {
        const label = type
          ? formatMetricLabel(type, row.x, locale)
          : row.x;
        return (
          <li key={`${row.x}-${row.y}`}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
              <span className="truncate font-medium text-foreground">{label}</span>
              <span className="shrink-0 tabular-nums text-muted">{row.y}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-border/60">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.max(4, (row.y / max) * 100)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function MetricTable({
  rows,
  emptyLabel,
  nameHeader,
  valueHeader,
  type,
  locale = "en",
}: {
  rows: UmamiMetricRow[];
  emptyLabel: string;
  nameHeader: string;
  valueHeader: string;
  type?: MetricKind;
  locale?: string;
}) {
  if (!rows.length) {
    return <p className="text-sm text-muted">{emptyLabel}</p>;
  }

  const total = rows.reduce((sum, r) => sum + r.y, 0) || 1;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border/70 text-xs text-muted">
          <tr>
            <th className="pb-2 pr-3 font-medium">{nameHeader}</th>
            <th className="pb-2 pr-3 text-right font-medium">{valueHeader}</th>
            <th className="w-28 pb-2 font-medium" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {rows.map((row) => {
            const label = type
              ? formatMetricLabel(type, row.x, locale)
              : row.x;
            const pct = Math.round((row.y / total) * 100);
            return (
              <tr key={`${row.x}-${row.y}`}>
                <td className="max-w-[14rem] truncate py-2.5 pr-3 font-medium text-foreground">
                  {label}
                </td>
                <td className="py-2.5 pr-3 text-right tabular-nums text-muted">
                  {row.y}
                  <span className="ml-1.5 text-xs opacity-70">({pct}%)</span>
                </td>
                <td className="py-2.5">
                  <div className="h-1.5 overflow-hidden rounded-full bg-border/60">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${Math.max(4, pct)}%` }}
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function MetricPanel({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="dash-card rounded-xl p-4">
      <h2 className="font-[family-name:var(--font-display)] text-sm font-semibold text-foreground">
        {title}
      </h2>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}
