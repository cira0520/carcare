"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { runReminderEmailsAction } from "./actions";

export function RunReminderEmailsButton() {
  const t = useTranslations("reminders");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function onClick() {
    startTransition(async () => {
      const result = await runReminderEmailsAction();
      if (!result.ok) {
        setMessage(t(`errors.${result.error ?? "server"}`));
        return;
      }
      setMessage(
        t("emailRunResult", {
          sent: result.sent ?? 0,
          skipped: result.skipped ?? 0,
          failed: result.failed ?? 0,
        }),
      );
    });
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="rounded border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-steel/40 disabled:opacity-60"
      >
        {pending ? t("emailRunning") : t("emailRun")}
      </button>
      {message ? (
        <p className="text-xs text-muted" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}
