"use client";

import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";

type ResaleEstimatorProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  inputLabel: string;
  withoutLabel: string;
  withLabel: string;
  diffLabel: string;
  disclaimer: string;
  cta: string;
};

/** Illustrative scenario tool — not a valuation or guaranteed uplift. */
export function ResaleEstimator({
  eyebrow,
  title,
  subtitle,
  inputLabel,
  withoutLabel,
  withLabel,
  diffLabel,
  disclaimer,
  cta,
}: ResaleEstimatorProps) {
  const [value, setValue] = useState(15000);
  const uplift = 0.04; // illustrative mid scenario (~€600 on €15k → “€500+” hero claim)

  const result = useMemo(() => {
    const without = Math.round(value * (1 - uplift));
    const withHist = value;
    const diff = withHist - without;
    const pct = Math.round(uplift * 1000) / 10;
    return { without, withHist, diff, pct };
  }, [value]);

  const fmt = (n: number) =>
    new Intl.NumberFormat("en-EU", {
      style: "currency",
      currency: "EUR",
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <section
      id="resale-estimate"
      className="relative scroll-mt-20 border-t border-border/80 landing-section"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {eyebrow}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {subtitle}
          </p>
        </Reveal>

        <Reveal delay={80} className="mt-10 max-w-xl">
          <label
            htmlFor="car-value"
            className="text-sm font-medium text-foreground"
          >
            {inputLabel}
          </label>
          <input
            id="car-value"
            type="range"
            min={3000}
            max={80000}
            step={500}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="mt-3 w-full accent-[var(--accent)]"
          />
          <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums">
            {fmt(value)}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="landing-card rounded-2xl p-4">
              <p className="text-xs text-muted">{withoutLabel}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                {fmt(result.without)}
              </p>
            </div>
            <div className="landing-card rounded-2xl border-accent/30 p-4">
              <p className="text-xs text-muted">{withLabel}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-accent">
                {fmt(result.withHist)}
              </p>
            </div>
            <div className="landing-card rounded-2xl p-4">
              <p className="text-xs text-muted">{diffLabel}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums">
                +{fmt(result.diff)} ({result.pct}%)
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">{disclaimer}</p>
          <Link href="/register?intent=driver" className="btn-primary mt-6 inline-flex !py-3">
            {cta}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
