import type { TrustLevel, HistoryTrust } from "./verification";
import type { VerificationStatus } from "@/lib/db/schema/service-records";

const BADGE_CLASS: Record<VerificationStatus, string> = {
  workshop_confirmed:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300",
  receipt:
    "bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300",
  owner:
    "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
  unverified:
    "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
};

const DOT_CLASS: Record<VerificationStatus, string> = {
  workshop_confirmed: "bg-emerald-500",
  receipt: "bg-sky-500",
  owner: "bg-amber-400",
  unverified: "bg-zinc-400",
};

const LEVEL_BAR: Record<TrustLevel, string> = {
  none: "bg-border",
  low: "bg-zinc-400",
  fair: "bg-amber-400",
  good: "bg-sky-500",
  excellent: "bg-emerald-500",
};

type VerificationBadgeProps = {
  status: VerificationStatus;
  label: string;
  size?: "sm" | "md";
};

export function VerificationBadge({
  status,
  label,
  size = "sm",
}: VerificationBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded font-medium ${BADGE_CLASS[status]} ${
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASS[status]}`} />
      {label}
    </span>
  );
}

type HistoryTrustMeterProps = {
  trust: HistoryTrust;
  title: string;
  subtitle: string;
  scoreLabel: string;
  levelLabel: string;
  legend: Record<VerificationStatus, string>;
};

export function HistoryTrustMeter({
  trust,
  title,
  subtitle,
  scoreLabel,
  levelLabel,
  legend,
}: HistoryTrustMeterProps) {
  return (
    <section className="rounded-xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
            {title}
          </p>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        <div className="text-right">
          <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tabular-nums text-foreground">
            {trust.total === 0 ? "—" : `${trust.score}%`}
          </p>
          <p className="text-xs font-medium text-muted">{levelLabel}</p>
        </div>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-border/60">
        <div
          className={`h-full rounded-full transition-all ${LEVEL_BAR[trust.level]}`}
          style={{ width: `${trust.total === 0 ? 0 : trust.score}%` }}
        />
      </div>
      <p className="mt-2 text-xs text-muted">{scoreLabel}</p>

      {trust.total > 0 ? (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {(Object.keys(legend) as VerificationStatus[]).map((status) => (
            <li
              key={status}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${DOT_CLASS[status]}`}
                />
                {legend[status]}
              </span>
              <span className="tabular-nums font-medium text-foreground">
                {trust.counts[status]}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
