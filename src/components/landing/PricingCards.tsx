"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { Check } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import {
  DEFAULT_PLAN_PRICES,
  type PublicPriceCatalog,
} from "@/features/billing/public-prices-types";

function formatEur(amount: number | null | undefined): string {
  if (amount == null) return "—";
  return amount.toFixed(2);
}

type PlanKey = "free" | "premium" | "pro" | "business" | "enterprise";

type PricingCardsProps = {
  catalog: PublicPriceCatalog;
  signedIn: boolean;
  labels: {
    perMonth: string;
    perYear: string;
    monthly: string;
    annual: string;
    savePercent: string;
    equivMonthly: string;
    featured: string;
    cta: string;
    ctaFree: string;
    ctaBusiness: string;
    ctaEnterprise: string;
    ctaManage: string;
    annualNote: string;
    contactPrice: string;
    plans: Record<
      PlanKey,
      { name: string; description: string; features: string[] }
    >;
  };
};

function displayForPlan(
  key: PlanKey,
  catalog: PublicPriceCatalog,
  interval: "monthly" | "yearly",
) {
  if (key === "free") {
    return {
      mode: "amount" as const,
      primary: "0",
      suffixKey: "perMonth" as const,
      secondary: null as string | null,
    };
  }
  if (key === "enterprise") {
    return {
      mode: "contact" as const,
      primary: null,
      suffixKey: "perMonth" as const,
      secondary: null,
    };
  }
  if (key === "business") {
    // Landing “Business” = B2B starter (admin: b2b starter price).
    const p = catalog.b2b.starter;
    if (interval === "yearly" && p.yearlyEur != null) {
      return {
        mode: "amount" as const,
        primary: formatEur(p.yearlyEur),
        suffixKey: "perYear" as const,
        secondary: p.yearlyEffectiveMonthlyEur
          ? formatEur(p.yearlyEffectiveMonthlyEur)
          : null,
      };
    }
    return {
      mode: "amount" as const,
      primary: formatEur(p.monthlyEur ?? DEFAULT_PLAN_PRICES.business),
      suffixKey: "perMonth" as const,
      secondary: null,
    };
  }
  const p = key === "premium" ? catalog.b2c.premium : catalog.b2c.pro;
  const fallback =
    key === "premium" ? DEFAULT_PLAN_PRICES.premium : DEFAULT_PLAN_PRICES.pro;
  if (interval === "yearly" && p.yearlyEur != null) {
    return {
      mode: "amount" as const,
      primary: formatEur(p.yearlyEur),
      suffixKey: "perYear" as const,
      secondary: p.yearlyEffectiveMonthlyEur
        ? formatEur(p.yearlyEffectiveMonthlyEur)
        : null,
    };
  }
  return {
    mode: "amount" as const,
    primary: formatEur(p.monthlyEur ?? fallback),
    suffixKey: "perMonth" as const,
    secondary: null,
  };
}

export function PricingCards({ catalog, signedIn, labels }: PricingCardsProps) {
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const discount = catalog.yearlyDiscountPercent;
  const planKeys: PlanKey[] = [
    "free",
    "premium",
    "pro",
    "business",
    "enterprise",
  ];

  return (
    <>
      <div className="mt-8 flex flex-col items-center gap-3">
        <div
          className="inline-flex rounded-full border border-border bg-surface p-1 dark:border-white/15 dark:bg-white/[0.04]"
          role="group"
          aria-label="Billing interval"
        >
          <button
            type="button"
            onClick={() => setInterval("monthly")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              interval === "monthly"
                ? "bg-accent text-white"
                : "text-muted hover:text-foreground"
            }`}
          >
            {labels.monthly}
          </button>
          <button
            type="button"
            onClick={() => setInterval("yearly")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              interval === "yearly"
                ? "bg-accent text-white"
                : "text-muted hover:text-foreground"
            }`}
          >
            {labels.annual}
            <span className="ml-1.5 text-[10px] font-bold uppercase opacity-90">
              −{discount}%
            </span>
          </button>
        </div>
        <p className="text-sm text-muted dark:text-white/50">
          {interval === "yearly"
            ? labels.savePercent.replace("{percent}", String(discount))
            : labels.annualNote.replace("{percent}", String(discount))}
        </p>
      </div>

      <div className="mx-auto mt-10 grid max-w-6xl gap-5 sm:grid-cols-2 xl:grid-cols-5">
        {planKeys.map((key, index) => {
          const featured = key === "premium";
          const features = labels.plans[key].features;
          const price = displayForPlan(key, catalog, interval);
          const href =
            key === "enterprise"
              ? "/contact"
              : key === "business"
                ? signedIn
                  ? "/workshop/onboarding"
                  : "/register?intent=workshop"
                : key === "free"
                  ? signedIn
                    ? "/app/vehicles"
                    : "/register?intent=driver"
                  : signedIn
                    ? "/app/billing"
                    : "/register?intent=driver";

          return (
            <Reveal
              key={key}
              as="article"
              delay={index * 80}
              className={`hover-glow relative flex flex-col rounded-2xl p-6 md:p-7 ${
                featured
                  ? "border border-accent bg-gradient-to-b from-accent/10 to-surface shadow-[0_20px_50px_-24px_rgba(37,99,235,0.35)] dark:from-accent/20 dark:to-white/[0.03] dark:shadow-[0_30px_70px_-28px_rgba(37,99,235,0.55)]"
                  : "landing-card"
              }`}
            >
              {featured ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
                  {labels.featured}
                </span>
              ) : null}

              {interval === "yearly" &&
              key !== "free" &&
              key !== "enterprise" ? (
                <span className="mb-2 inline-flex w-fit rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wide text-emerald-600 uppercase dark:text-emerald-400">
                  −{discount}%
                </span>
              ) : null}

              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                {labels.plans[key].name}
              </h3>
              <p className="mt-2 text-sm text-muted dark:text-white/55">
                {labels.plans[key].description}
              </p>

              {price.mode === "contact" ? (
                <p className="mt-8 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
                  {labels.contactPrice}
                </p>
              ) : (
                <>
                  <p className="mt-8 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">
                      €{price.primary}
                    </span>
                    <span className="text-sm text-muted dark:text-white/45">
                      {price.suffixKey === "perYear"
                        ? labels.perYear
                        : labels.perMonth}
                    </span>
                  </p>
                  {price.secondary ? (
                    <p className="mt-2 text-sm font-medium text-accent dark:text-sky-200/90">
                      {labels.equivMonthly.replace("{price}", price.secondary)}
                    </p>
                  ) : null}
                </>
              )}

              <ul className="mt-8 flex flex-1 flex-col gap-3 text-sm text-foreground/80 dark:text-white/70">
                {features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      strokeWidth={2}
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                href={href}
                className={`mt-10 inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  featured
                    ? "btn-primary w-full"
                    : "w-full border border-border bg-surface text-foreground hover:border-accent/40 hover:bg-accent/5 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.07]"
                }`}
              >
                {key === "enterprise"
                  ? labels.ctaEnterprise
                  : key === "business"
                    ? labels.ctaBusiness
                    : key === "free"
                      ? labels.ctaFree
                      : signedIn
                        ? labels.ctaManage
                        : labels.cta}
              </Link>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}
