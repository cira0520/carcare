"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type { CryptoWalletConfig } from "@/features/billing/crypto-wallet";
import type { PaidPlan } from "@/features/billing/plans";

type PlanPrice = { plan: PaidPlan; priceEur: number };

type CryptoPayPanelProps = {
  config: CryptoWalletConfig;
  userEmail: string;
  prices: PlanPrice[];
  currentPlan: string;
};

export function CryptoPayPanel({
  config,
  userEmail,
  prices,
  currentPlan,
}: CryptoPayPanelProps) {
  const t = useTranslations("billing.crypto");
  const paidOptions = prices.filter((p) => p.plan !== currentPlan);
  const [plan, setPlan] = useState<PaidPlan>(
    paidOptions[0]?.plan ?? prices[0]?.plan ?? "premium",
  );
  const [copied, setCopied] = useState(false);

  const selected = useMemo(
    () => prices.find((p) => p.plan === plan) ?? prices[0],
    [plan, prices],
  );

  if (!config.enabled) return null;

  async function copyAddress() {
    if (!config.address) return;
    try {
      await navigator.clipboard.writeText(config.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const amount = selected?.priceEur?.toFixed(2) ?? "—";
  const mailto = (() => {
    const subject = encodeURIComponent(
      `Crypto payment — ${plan} — ${userEmail}`,
    );
    const body = encodeURIComponent(
      [
        `Account: ${userEmail}`,
        `Plan: ${plan}`,
        `Amount: ${amount} ${config.asset}`,
        `Network: ${config.network}`,
        `Tx hash / screenshot: `,
      ].join("\n"),
    );
    return `mailto:${config.contactEmail}?subject=${subject}&body=${body}`;
  })();

  return (
    <div className="rounded-xl border border-border bg-surface p-5">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
        {t("eyebrow")}
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
        {t("title")}
      </h2>
      <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>

      {!config.ready || !config.address ? (
        <p className="mt-4 text-sm text-muted">{t("notReady")}</p>
      ) : (
        <div className="mt-4 space-y-4">
          {paidOptions.length > 1 ? (
            <div>
              <label
                htmlFor="crypto-plan"
                className="text-xs font-medium text-muted"
              >
                {t("selectPlan")}
              </label>
              <select
                id="crypto-plan"
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={plan}
                onChange={(e) => setPlan(e.target.value as PaidPlan)}
              >
                {paidOptions.map((p) => (
                  <option key={p.plan} value={p.plan}>
                    {t(`plans.${p.plan}`, {
                      price: p.priceEur.toFixed(2),
                      asset: config.asset,
                    })}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="rounded-lg border border-border bg-background px-3 py-3">
            <p className="text-xs text-muted">{t("sendExact")}</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
              {amount} {config.asset}
            </p>
            <p className="mt-1 text-xs text-muted">
              {t("network", { network: config.network })}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted">{t("addressLabel")}</p>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
              <code className="block flex-1 break-all rounded border border-border bg-background px-3 py-2 text-xs text-foreground">
                {config.address}
              </code>
              <button
                type="button"
                onClick={copyAddress}
                className="rounded border border-border px-3 py-2 text-sm font-medium text-foreground hover:border-steel/40"
              >
                {copied ? t("copied") : t("copy")}
              </button>
            </div>
          </div>

          <p className="text-sm text-muted">
            {t("memo", { email: userEmail })}
          </p>
          <p className="text-sm text-muted">{t("manualNote")}</p>

          <a
            href={mailto}
            className="inline-flex rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
          >
            {t("notify")}
          </a>
        </div>
      )}
    </div>
  );
}
