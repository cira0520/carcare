"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { BillingInterval, PaidPlan } from "@/features/billing/plans";
import { createNowPaymentsCheckoutAction } from "@/features/billing/nowpayments/actions";

type PlanOption = {
  plan: PaidPlan;
  monthlyEur: number;
  yearlyEur: number;
};

type NowPaymentsPayPanelProps = {
  locale: string;
  prices: PlanOption[];
  currentPlan: string;
  yearlyDiscountPercent: number;
};

export function NowPaymentsPayPanel({
  locale,
  prices,
  currentPlan,
  yearlyDiscountPercent,
}: NowPaymentsPayPanelProps) {
  const t = useTranslations("billing.crypto");
  const paidOptions = prices.filter((p) => p.plan !== currentPlan);
  const [plan, setPlan] = useState<PaidPlan>(
    paidOptions[0]?.plan ?? prices[0]?.plan ?? "premium",
  );
  const [interval, setIntervalBilling] = useState<BillingInterval>("monthly");

  const selected = prices.find((p) => p.plan === plan) ?? prices[0];
  const amount =
    interval === "yearly" ? selected?.yearlyEur : selected?.monthlyEur;

  return (
    <div className="rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-surface to-surface p-5 shadow-[var(--shadow-soft)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold tracking-[0.16em] text-emerald-600 uppercase dark:text-emerald-400">
          {t("eyebrow")}
        </p>
        <a
          href="https://nowpayments.io"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200"
        >
          <span
            className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500"
            aria-hidden
          />
          {t("poweredBy")}
        </a>
      </div>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
        {t("title")}
      </h2>
      <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>

      <form action={createNowPaymentsCheckoutAction} className="mt-4 space-y-4">
        <input type="hidden" name="locale" value={locale} />

        {paidOptions.length > 1 ? (
          <div>
            <label htmlFor="np-plan" className="text-xs font-medium text-muted">
              {t("selectPlan")}
            </label>
            <select
              id="np-plan"
              name="plan"
              value={plan}
              onChange={(e) => setPlan(e.target.value as PaidPlan)}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
            >
              {paidOptions.map((p) => (
                <option key={p.plan} value={p.plan}>
                  {t(`plans.${p.plan}`, {
                    price:
                      interval === "yearly"
                        ? p.yearlyEur.toFixed(2)
                        : p.monthlyEur.toFixed(2),
                  })}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <input type="hidden" name="plan" value={plan} />
        )}

        <div>
          <label
            htmlFor="np-interval"
            className="text-xs font-medium text-muted"
          >
            {t("selectInterval")}
          </label>
          <select
            id="np-interval"
            name="interval"
            value={interval}
            onChange={(e) =>
              setIntervalBilling(e.target.value as BillingInterval)
            }
            className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="monthly">{t("intervalMonthly")}</option>
            <option value="yearly">
              {t("intervalYearly", { discount: yearlyDiscountPercent })}
            </option>
          </select>
        </div>

        <p className="text-sm text-foreground">
          {t("amountDue", { price: amount?.toFixed(2) ?? "—" })}
        </p>
        <p className="text-xs text-muted">{t("autoNote")}</p>

        <button type="submit" className="btn-primary w-full sm:w-auto">
          {t("pay")}
        </button>
      </form>
    </div>
  );
}
