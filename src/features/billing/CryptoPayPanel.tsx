"use client";

import { useActionState, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import type {
  CryptoWalletConfig,
  CryptoWalletOptionId,
} from "@/features/billing/crypto-wallet-options";
import type { PaidPlan } from "@/features/billing/plans";
import {
  notifyCryptoPaymentAction,
  type CryptoNotifyState,
} from "@/features/billing/actions";

type PlanPrice = { plan: PaidPlan; priceEur: number };

type CryptoPayPanelProps = {
  config: CryptoWalletConfig;
  userEmail: string;
  prices: PlanPrice[];
  currentPlan: string;
};

const initialNotify: CryptoNotifyState = { ok: false };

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
  const [walletId, setWalletId] = useState<CryptoWalletOptionId | "">(
    config.wallets[0]?.id ?? "",
  );
  const [copied, setCopied] = useState(false);
  const [notifyState, notifyAction, notifyPending] = useActionState(
    notifyCryptoPaymentAction,
    initialNotify,
  );

  const selectedPlan = useMemo(
    () => prices.find((p) => p.plan === plan) ?? prices[0],
    [plan, prices],
  );
  const selectedWallet = useMemo(
    () =>
      config.wallets.find((w) => w.id === walletId) ?? config.wallets[0] ?? null,
    [config.wallets, walletId],
  );

  if (!config.enabled) return null;

  async function copyAddress() {
    if (!selectedWallet?.address) return;
    try {
      await navigator.clipboard.writeText(selectedWallet.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const amountEur = selectedPlan?.priceEur?.toFixed(2) ?? "—";
  const amountLabel =
    selectedWallet?.kind === "stable"
      ? `${amountEur} ${selectedWallet.asset}`
      : t("amountFiat", {
          price: amountEur,
          asset: selectedWallet?.asset ?? "",
        });

  return (
    <div className="rounded-xl border border-border/80 bg-surface p-5 shadow-[var(--shadow-soft)]">
      <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
        {t("eyebrow")}
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
        {t("title")}
      </h2>
      <p className="mt-2 text-sm text-muted">{t("subtitle")}</p>

      {!config.ready || !selectedWallet ? (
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
                      asset: "€",
                    })}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          {config.wallets.length > 1 ? (
            <div>
              <label
                htmlFor="crypto-asset"
                className="text-xs font-medium text-muted"
              >
                {t("selectAsset")}
              </label>
              <select
                id="crypto-asset"
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground"
                value={selectedWallet.id}
                onChange={(e) =>
                  setWalletId(e.target.value as CryptoWalletOptionId)
                }
              >
                {config.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.asset} · {w.network}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="rounded-lg border border-border bg-background px-3 py-3">
            <p className="text-xs text-muted">{t("sendExact")}</p>
            <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
              {amountLabel}
            </p>
            <p className="mt-1 text-xs text-muted">
              {t("network", { network: selectedWallet.network })}
            </p>
            {selectedWallet.kind === "volatile" ? (
              <p className="mt-2 text-xs text-muted">{t("volatileNote")}</p>
            ) : null}
          </div>

          <div>
            <p className="text-xs font-medium text-muted">{t("addressLabel")}</p>
            <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center">
              <code className="block flex-1 break-all rounded border border-border bg-background px-3 py-2 text-xs text-foreground">
                {selectedWallet.address}
              </code>
              <button
                type="button"
                onClick={() => void copyAddress()}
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

          <form action={notifyAction} className="space-y-3">
            <input type="hidden" name="plan" value={plan} />
            <input type="hidden" name="asset" value={selectedWallet.asset} />
            <input type="hidden" name="network" value={selectedWallet.network} />
            <input type="hidden" name="address" value={selectedWallet.address} />
            <input type="hidden" name="amount" value={amountLabel} />

            <label className="block text-sm">
              <span className="text-xs font-medium text-muted">
                {t("txHashLabel")}
              </span>
              <input
                name="txHash"
                type="text"
                maxLength={200}
                placeholder={t("txHashPlaceholder")}
                className="mt-1 w-full rounded border border-border bg-background px-3 py-2 text-sm text-foreground"
              />
            </label>

            <button
              type="submit"
              disabled={notifyPending || notifyState.ok}
              className="btn-primary w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60"
            >
              {notifyPending
                ? t("notifySending")
                : notifyState.ok
                  ? t("notifySent")
                  : t("notify")}
            </button>

            {notifyState.ok ? (
              <p className="text-sm text-emerald-600" role="status">
                {t("notifySuccess", {
                  email: "office@carcaredigital.com",
                })}
              </p>
            ) : null}
            {notifyState.error ? (
              <p className="text-sm text-rose-600" role="alert">
                {t(`notifyErrors.${notifyState.error}`)}
              </p>
            ) : null}
          </form>
        </div>
      )}
    </div>
  );
}
