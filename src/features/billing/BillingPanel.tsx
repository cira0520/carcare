"use client";

import { useTranslations } from "next-intl";
import {
  createCheckoutAction,
  createPortalAction,
} from "@/features/billing/actions";
import type { BillingSummary } from "@/features/billing/service";
import {
  LemonSqueezyBadge,
  NowPaymentsBadge,
} from "@/components/landing/PaymentGateways";
import { DEFAULT_PLAN_PRICES } from "@/features/billing/public-prices-types";

type BillingPanelProps = {
  locale: string;
  summary: BillingSummary;
  /** Lemon Squeezy keys present (may still be coming-soon). */
  lemonConfigured: boolean;
  /** Card checkout via Lemon Squeezy is live. */
  lemonCheckoutLive: boolean;
  flash?: string | null;
  /** Live prices from admin catalog. */
  planPrices?: {
    premiumMonthly: number;
    premiumYearly: number;
    proMonthly: number;
    proYearly: number;
    yearlyDiscountPercent: number;
  };
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024)
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function BillingPanel({
  locale,
  summary,
  lemonConfigured,
  lemonCheckoutLive,
  flash,
  planPrices,
}: BillingPanelProps) {
  const t = useTranslations("billing");
  const discount = planPrices?.yearlyDiscountPercent ?? 20;
  const premiumMonthly =
    planPrices?.premiumMonthly ?? DEFAULT_PLAN_PRICES.premium;
  const proMonthly = planPrices?.proMonthly ?? DEFAULT_PLAN_PRICES.pro;
  const premiumYearly =
    planPrices?.premiumYearly ??
    Math.round(premiumMonthly * 12 * (1 - discount / 100) * 100) / 100;
  const proYearly =
    planPrices?.proYearly ??
    Math.round(proMonthly * 12 * (1 - discount / 100) * 100) / 100;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {flash === "success" ? (
        <p
          className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
        >
          {t("flash.success")}
        </p>
      ) : null}
      {flash === "canceled" ? (
        <p className="rounded border border-border bg-surface px-3 py-2 text-sm text-muted">
          {t("flash.canceled")}
        </p>
      ) : null}
      {flash && flash.startsWith("error:") ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${flash.slice("error:".length)}`)}
        </p>
      ) : null}

      <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-[var(--shadow-soft)]">
        <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
          {t("currentPlan")}
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground">
          {t(`plans.${summary.plan}.name`)}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {summary.priceEur && summary.priceEur > 0
            ? t("priceLine", { price: summary.priceEur.toFixed(2) })
            : t("plans.free.priceLine")}
        </p>
        {summary.stripeSubscriptionStatus ? (
          <p className="mt-2 text-xs text-muted">
            {t("status", { status: summary.stripeSubscriptionStatus })}
          </p>
        ) : null}
        {summary.planExpiresAt ? (
          <p className="mt-2 text-xs text-muted">
            {t("manualExpires", {
              date: new Date(summary.planExpiresAt).toLocaleDateString(locale),
            })}
          </p>
        ) : null}

        <ul className="mt-4 space-y-1 text-sm text-muted">
          <li>
            {t("usage.vehicles", {
              used: summary.vehicleCount,
              max: summary.maxVehicles,
            })}
          </li>
          <li>
            {t("usage.storage", {
              used: formatBytes(summary.storageUsedBytes),
              max: formatBytes(summary.storageLimitBytes),
            })}
          </li>
          <li>
            {summary.pdfReports ? t("usage.pdfOn") : t("usage.pdfOff")}
          </li>
        </ul>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted">
          {lemonCheckoutLive ? t("checkoutHintLive") : t("checkoutHint")}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <LemonSqueezyBadge />
          <NowPaymentsBadge />
        </div>

        <ul
          className="flex flex-wrap gap-2"
          aria-label={t("paymentMethodsLabel")}
        >
          {(t.raw("paymentMethods") as string[]).map((name) => (
            <li
              key={name}
              className={
                lemonCheckoutLive
                  ? "rounded border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
                  : "rounded border border-dashed border-border bg-background/60 px-2.5 py-1 text-xs font-medium text-muted"
              }
            >
              {name}
              {!lemonCheckoutLive ? (
                <span className="ml-1.5 text-[10px] uppercase opacity-80">
                  · {t("paymentMethodsSoon")}
                </span>
              ) : null}
            </li>
          ))}
        </ul>

        {!lemonCheckoutLive ? (
          <p className="text-xs text-muted">{t("paymentMethodsSoonHint")}</p>
        ) : null}

        {lemonCheckoutLive ? (
          <>
            {summary.plan !== "premium" ? (
              <form action={createCheckoutAction} className="flex flex-wrap gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="plan" value="premium" />
                <select
                  name="interval"
                  defaultValue="monthly"
                  className="rounded border border-border bg-background px-3 py-2.5 text-sm"
                  aria-label={t("billingInterval")}
                >
                  <option value="monthly">
                    {t("intervalMonthlyPrice", { price: premiumMonthly.toFixed(2) })}
                  </option>
                  <option value="yearly">
                    {t("intervalYearlyPrice", {
                      price: premiumYearly.toFixed(2),
                      percent: discount,
                    })}
                  </option>
                </select>
                <button
                  type="submit"
                  className="btn-primary w-full sm:w-auto"
                >
                  {t("subscribePlusPrice", { price: premiumMonthly.toFixed(2) })}
                </button>
              </form>
            ) : null}
            {summary.plan !== "pro" ? (
              <form action={createCheckoutAction} className="flex flex-wrap gap-2">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="plan" value="pro" />
                <select
                  name="interval"
                  defaultValue="monthly"
                  className="rounded border border-border bg-background px-3 py-2.5 text-sm"
                  aria-label={t("billingInterval")}
                >
                  <option value="monthly">
                    {t("intervalMonthlyPrice", { price: proMonthly.toFixed(2) })}
                  </option>
                  <option value="yearly">
                    {t("intervalYearlyPrice", {
                      price: proYearly.toFixed(2),
                      percent: discount,
                    })}
                  </option>
                </select>
                <button
                  type="submit"
                  className="w-full rounded border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:border-steel/40 sm:w-auto"
                >
                  {t("subscribeProPrice", { price: proMonthly.toFixed(2) })}
                </button>
              </form>
            ) : null}
            {summary.stripeCustomerId ? (
              <form action={createPortalAction}>
                <input type="hidden" name="locale" value={locale} />
                <button
                  type="submit"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  {t("manage")}
                </button>
              </form>
            ) : null}
          </>
        ) : lemonConfigured ? (
          <p className="text-xs text-muted">{t("lemonReadyNotLive")}</p>
        ) : null}
      </div>
    </div>
  );
}
