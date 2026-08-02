import { Link } from "@/i18n/navigation";

export function AdminStatCard({
  label,
  value,
  hint,
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  href?: string;
}) {
  const inner = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
    </>
  );

  const className =
    "block rounded-xl border border-border bg-surface p-5 transition-colors";

  if (href) {
    return (
      <Link href={href} className={`${className} hover:border-accent/40`}>
        {inner}
      </Link>
    );
  }

  return <div className={className}>{inner}</div>;
}

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground md:text-[1.75rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions}
    </div>
  );
}

export function AdminToolbar({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 rounded-xl border border-border bg-surface p-3">
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

export function AdminTable({
  headers,
  children,
}: {
  headers: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-border bg-surface/80 text-xs text-muted">
          <tr>
            {headers.map((h, i) => (
              <th key={`${h}-${i}`} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-background [&_td]:px-4 [&_td]:py-3">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function AdminStatusPill({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const key = status.toLowerCase().replace(/\s+/g, "_");
  const tone =
    key === "active"
      ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
      : key === "suspended" || key === "archived"
        ? "bg-rose-500/10 text-rose-700 dark:text-rose-400"
        : key === "pending" || key === "pending_verification" || key === "open"
          ? "bg-amber-500/10 text-amber-800 dark:text-amber-400"
          : "bg-border/60 text-muted";

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium capitalize ${tone}`}
    >
      {label ?? status.replaceAll("_", " ")}
    </span>
  );
}

export function SimpleBars({
  data,
  labelKey = "label",
  valueKey = "value",
}: {
  data: Record<string, string | number>[];
  labelKey?: string;
  valueKey?: string;
}) {
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey] || 0)));
  return (
    <div className="space-y-2.5">
      {data.map((d) => {
        const v = Number(d[valueKey] || 0);
        const pct = Math.round((v / max) * 100);
        return (
          <div key={String(d[labelKey])}>
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>{String(d[labelKey])}</span>
              <span className="tabular-nums text-foreground">{v}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-border/60">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminEmpty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-border px-4 py-12 text-center text-sm text-muted">
      {children}
    </p>
  );
}

export function AdminBackLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link href={href} className="text-sm text-accent hover:underline">
      ← {label}
    </Link>
  );
}

export function AdminPanel({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      {title ? (
        <h3 className="mb-4 text-sm font-semibold text-foreground">{title}</h3>
      ) : null}
      {children}
    </div>
  );
}

export function AdminQuickLink({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-border bg-surface px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
    >
      {label}
    </Link>
  );
}
