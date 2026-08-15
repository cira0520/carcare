import type { CSSProperties, ReactNode } from "react";
import { CountUp } from "@/components/ui/CountUp";

export type ScoreLevel =
  | "excellent"
  | "good"
  | "fair"
  | "low"
  | "insufficient";

type ScoreCardProps = {
  title: string;
  score: number;
  max?: number;
  levelLabel: string;
  /** Machine level for color tone */
  level?: ScoreLevel;
  hint?: string;
  whyLabel?: string;
  reasons?: string[];
  components?: Array<{ label: string; value: number }>;
  /** Visually distinguish Integrity vs Health */
  variant?: "health" | "integrity" | "default";
  footer?: ReactNode;
};

function levelTone(level: ScoreLevel | string) {
  if (level === "excellent" || level === "good") return "text-[var(--success)]";
  if (level === "fair") return "text-[var(--warning)]";
  if (level === "low") return "text-[var(--danger)]";
  return "text-muted";
}

export function ScoreCard({
  title,
  score,
  max = 100,
  levelLabel,
  level,
  hint,
  whyLabel = "Why?",
  reasons,
  components,
  variant = "default",
  footer,
}: ScoreCardProps) {
  const pct = Math.max(0, Math.min(100, Math.round((score / max) * 100)));
  const ringAccent =
    variant === "integrity"
      ? "var(--info)"
      : variant === "health"
        ? "var(--success)"
        : "var(--accent)";
  const toneLevel = level ?? "insufficient";

  return (
    <article className="dash-card flex h-full flex-col rounded-2xl p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-muted uppercase">
            {title}
          </p>
          <p
            className={`mt-3 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight tabular-nums text-foreground md:text-5xl`}
          >
            <CountUp value={score} />
            <span className="text-lg font-medium text-muted"> / {max}</span>
          </p>
          <p className={`mt-1 text-sm font-semibold ${levelTone(toneLevel)}`}>
            {levelLabel}
          </p>
          {hint ? <p className="mt-2 text-xs leading-relaxed text-muted">{hint}</p> : null}
        </div>
        <div
          className="relative h-16 w-16 shrink-0 rounded-full p-[3px] md:h-20 md:w-20"
          style={
            {
              "--score": pct,
              background: `conic-gradient(${ringAccent} calc(${pct} * 1%), color-mix(in oklab, var(--border) 70%, transparent) 0)`,
            } as CSSProperties
          }
          aria-hidden
        >
          <div className="flex h-full w-full items-center justify-center rounded-full bg-surface text-xs font-semibold tabular-nums text-foreground">
            {pct}%
          </div>
        </div>
      </div>

      {reasons && reasons.length > 0 ? (
        <details className="mt-4 border-t border-border/60 pt-3">
          <summary className="cursor-pointer text-sm font-semibold text-accent outline-none">
            {whyLabel}
          </summary>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            {reasons.map((r) => (
              <li key={r}>· {r}</li>
            ))}
          </ul>
          {components && components.length > 0 ? (
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">
              {components.map((c) => (
                <div key={c.label} className="flex justify-between gap-2">
                  <dt className="text-muted">{c.label}</dt>
                  <dd className="font-semibold tabular-nums text-foreground">
                    {c.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </details>
      ) : null}

      {footer ? <div className="mt-auto pt-4">{footer}</div> : null}
    </article>
  );
}
