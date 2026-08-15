"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Bell, BellOff, Check } from "lucide-react";
import {
  isPushSupported,
  registerPushServiceWorker,
  subscribeToPush,
} from "@/features/push/client";

type Status = {
  configured: boolean;
  publicKey: string | null;
  subscribed: boolean;
  deviceCount: number;
  notifyPush: boolean;
};

const DISMISS_KEY = "cc_push_prompt_dismissed";

export function EnablePushPrompt() {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(true);
  const [supported, setSupported] = useState(true);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/push/status");
      if (!res.ok) return;
      const json = (await res.json()) as { data: Status };
      setStatus(json.data);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    setSupported(isPushSupported());
    setDismissed(localStorage.getItem(DISMISS_KEY) === "1");
    void registerPushServiceWorker();
    void load();
  }, [load]);

  if (!supported || !status?.configured) return null;
  if (status.subscribed || dismissed) return null;
  if (typeof Notification !== "undefined" && Notification.permission === "denied") {
    return (
      <div className="mb-6 rounded-xl border border-border bg-surface/80 px-4 py-3 text-sm text-muted">
        {t("blocked")}
      </div>
    );
  }

  async function enable() {
    if (!status?.publicKey) return;
    setBusy(true);
    setMessage(null);
    const result = await subscribeToPush({
      publicKey: status.publicKey,
      locale,
    });
    setBusy(false);
    if (result.ok) {
      setMessage(t("enabled"));
      await load();
      return;
    }
    if (result.error === "denied") setMessage(t("blocked"));
    else if (result.error === "unsupported") setMessage(t("unsupported"));
    else setMessage(t("enableFailed"));
  }

  function dismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  }

  return (
    <div className="mb-6 rounded-xl border border-accent/30 bg-accent/5 px-4 py-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-accent/15 p-2 text-accent">
          <Bell className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-foreground">
            {t("enableTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("enableBody")}</p>
          <ul className="mt-2 list-inside list-disc text-xs text-muted">
            <li>{t("benefitService")}</li>
            <li>{t("benefitRegistration")}</li>
            <li>{t("benefitVehicle")}</li>
            <li>{t("benefitBilling")}</li>
          </ul>
          {message ? (
            <p className="mt-2 flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
              <Check className="h-4 w-4" aria-hidden />
              {message}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn-primary"
              disabled={busy}
              onClick={() => void enable()}
            >
              {busy ? t("enabling") : t("enableCta")}
            </button>
            <button
              type="button"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border px-3 text-sm text-muted hover:text-foreground"
              onClick={dismiss}
            >
              <BellOff className="h-4 w-4" aria-hidden />
              {t("notNow")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
