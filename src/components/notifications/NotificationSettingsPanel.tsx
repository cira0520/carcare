"use client";

import { useCallback, useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  isPushSupported,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/features/push/client";
import type { PushPreferences } from "@/lib/db/schema/push-notifications";

type Status = {
  configured: boolean;
  publicKey: string | null;
  subscribed: boolean;
  deviceCount: number;
  notifyPush: boolean;
  preferences: PushPreferences;
};

const PREF_KEYS: (keyof PushPreferences)[] = [
  "service",
  "registration",
  "vehicle",
  "dtc",
  "billing",
  "security",
  "marketing",
];

export function NotificationSettingsPanel() {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const [status, setStatus] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const supported = isPushSupported();

  const load = useCallback(async () => {
    const res = await fetch("/api/v1/push/status");
    if (!res.ok) return;
    const json = (await res.json()) as { data: Status };
    setStatus(json.data);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function savePrefs(next: {
    notifyPush?: boolean;
    preferences?: Partial<PushPreferences>;
  }) {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/v1/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_preferences", ...next }),
    });
    setBusy(false);
    if (res.ok) {
      setMsg(t("prefsSaved"));
      await load();
    }
  }

  async function togglePushMaster(on: boolean) {
    if (on) {
      if (!status?.publicKey) return;
      setBusy(true);
      const result = await subscribeToPush({
        publicKey: status.publicKey,
        locale,
      });
      setBusy(false);
      if (!result.ok) {
        setMsg(
          result.error === "denied"
            ? t("blocked")
            : result.error === "unsupported"
              ? t("unsupported")
              : t("enableFailed"),
        );
        return;
      }
      await savePrefs({ notifyPush: true });
      return;
    }
    setBusy(true);
    await unsubscribeFromPush();
    await savePrefs({ notifyPush: false });
    setBusy(false);
  }

  async function sendTest() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/v1/push/test", { method: "POST" });
    setBusy(false);
    if (res.ok) setMsg(t("testSent"));
    else setMsg(t("testFailed"));
  }

  if (!status) {
    return <p className="text-sm text-muted">{t("loading")}</p>;
  }

  return (
    <div className="space-y-6">
      <fieldset className="rounded-lg border border-border bg-surface px-4 py-4">
        <legend className="px-1 text-sm font-semibold text-foreground">
          {t("pushMaster")}
        </legend>
        {!supported ? (
          <p className="text-sm text-muted">{t("unsupported")}</p>
        ) : !status.configured ? (
          <p className="text-sm text-muted">{t("notConfigured")}</p>
        ) : (
          <>
            <label className="flex items-center justify-between gap-3 text-sm text-foreground">
              <span>{t("pushMaster")}</span>
              <input
                type="checkbox"
                className="size-4 rounded border-border"
                checked={status.notifyPush && status.subscribed}
                disabled={busy}
                onChange={(e) => void togglePushMaster(e.target.checked)}
              />
            </label>
            <p className="mt-2 text-xs text-muted">
              {t("devices", { count: status.deviceCount })}
            </p>
            {status.subscribed ? (
              <button
                type="button"
                className="btn-primary mt-3"
                disabled={busy}
                onClick={() => void sendTest()}
              >
                {t("sendTest")}
              </button>
            ) : null}
          </>
        )}
      </fieldset>

      <fieldset className="rounded-lg border border-border bg-surface px-4 py-4">
        <legend className="px-1 text-sm font-semibold text-foreground">
          {t("categories")}
        </legend>
        <div className="mt-2 flex flex-col gap-2">
          {PREF_KEYS.map((key) => (
            <label
              key={key}
              className="flex items-center justify-between gap-3 text-sm text-foreground"
            >
              <span>{t(`pref.${key}`)}</span>
              <input
                type="checkbox"
                className="size-4 rounded border-border"
                checked={Boolean(status.preferences[key])}
                disabled={busy || key === "security"}
                onChange={(e) =>
                  void savePrefs({
                    preferences: { [key]: e.target.checked },
                  })
                }
              />
            </label>
          ))}
        </div>
      </fieldset>

      {msg ? (
        <p className="text-sm text-emerald-600 dark:text-emerald-400" role="status">
          {msg}
        </p>
      ) : null}
    </div>
  );
}
