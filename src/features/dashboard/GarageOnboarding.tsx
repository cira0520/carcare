"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Car, ClipboardList, QrCode } from "lucide-react";

type Step = {
  title: string;
  body: string;
};

type GarageOnboardingProps = {
  name: string;
  eyebrow: string;
  title: string;
  hint: string;
  cta: string;
  steps: Step[];
  timeNote: string;
};

const ICONS = [Car, ClipboardList, QrCode] as const;

export function GarageOnboarding({
  name,
  eyebrow,
  title,
  hint,
  cta,
  steps,
  timeNote,
}: GarageOnboardingProps) {
  const [active, setActive] = useState(0);
  const safeSteps = steps.slice(0, 3);

  useEffect(() => {
    if (safeSteps.length < 2) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % safeSteps.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [safeSteps.length]);

  return (
    <div className="panel-soft-diag overflow-hidden rounded-2xl border border-border/80 bg-surface text-foreground shadow-[var(--shadow-soft)]">
      <div className="grid gap-10 px-6 py-12 md:grid-cols-[1.15fr_0.85fr] md:px-10 md:py-16">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {title.replace("{name}", name)}
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            {hint}
          </p>
          <p className="mt-2 text-sm font-medium text-accent">{timeNote}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/app/vehicles/new" className="btn-primary">
              {cta}
            </Link>
          </div>
        </div>

        <ol className="flex flex-col gap-3" aria-label="Setup steps">
          {safeSteps.map((step, index) => {
            const Icon = ICONS[index] ?? Car;
            const isActive = active === index;
            return (
              <li key={step.title}>
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  className={`w-full rounded-xl border px-4 py-4 text-left transition duration-300 ${
                    isActive
                      ? "translate-x-0.5 border-accent/50 bg-accent/10"
                      : "border-border/80 bg-background/40 hover:border-accent/30"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition duration-300 ${
                        isActive
                          ? "scale-105 bg-accent text-white"
                          : "bg-muted/15 text-muted"
                      }`}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold tracking-[0.16em] text-muted uppercase">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <p className="font-semibold text-foreground">
                          {step.title}
                        </p>
                      </div>
                      <p
                        className={`mt-1.5 text-sm leading-relaxed text-muted transition-opacity duration-300 ${
                          isActive ? "opacity-100" : "opacity-65"
                        }`}
                      >
                        {step.body}
                      </p>
                      <span
                        className={`mt-3 block h-0.5 rounded-full bg-accent transition-all duration-[3400ms] ease-linear ${
                          isActive ? "w-full opacity-100" : "w-0 opacity-0"
                        }`}
                        aria-hidden
                      />
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
