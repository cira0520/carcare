import type { WhatWeKnowItem } from "@/features/truth-engine";

type EvidenceTone =
  | WhatWeKnowItem["badge"]
  | "needs_verification";

const BADGE_STYLES: Record<
  EvidenceTone,
  { className: string; symbol: string }
> = {
  verified: {
    className: "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    symbol: "●",
  },
  supported: {
    className: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    symbol: "●",
  },
  user_reported: {
    className: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
    symbol: "●",
  },
  estimated: {
    className: "border-orange-500/40 bg-orange-500/10 text-orange-800 dark:text-orange-200",
    symbol: "●",
  },
  conflicted: {
    className: "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
    symbol: "●",
  },
  needs_verification: {
    className: "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200",
    symbol: "○",
  },
  unknown: {
    className: "border-border bg-muted/40 text-muted",
    symbol: "○",
  },
};

export function ConfidenceBadge({
  badge,
  label,
  confidence,
}: {
  badge: EvidenceTone;
  label: string;
  confidence?: number;
}) {
  const style = BADGE_STYLES[badge] ?? BADGE_STYLES.unknown;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-semibold ${style.className}`}
    >
      <span aria-hidden>{style.symbol}</span>
      <span>{label}</span>
      {typeof confidence === "number" ? (
        <span className="font-normal opacity-80">{confidence}%</span>
      ) : null}
    </span>
  );
}

/** Alias for product language: evidence / trust state chips. */
export const EvidenceBadge = ConfidenceBadge;

export function SourceBadge({ source }: { source: string }) {
  return (
    <span className="inline-flex rounded-md border border-border/80 bg-background/60 px-2 py-0.5 text-xs font-medium text-muted">
      {source}
    </span>
  );
}
