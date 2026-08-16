"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  askAdvisorAction,
  type AdvisorActionState,
} from "@/features/advisor/actions";
import type {
  AdvisorMessageView,
  AdvisorQuota,
} from "@/features/advisor/service";

type AdvisorChatProps = {
  vehicleId: string;
  locale: string;
  initialMessages: AdvisorMessageView[];
  initialQuota: AdvisorQuota;
  /** Larger chat area on dedicated assistant page */
  tall?: boolean;
  vehicleLabel?: string;
};

const initialState: AdvisorActionState = { ok: false };

const SUGGESTION_KEYS = [
  "suggestions.check",
  "suggestions.majorService",
  "suggestions.watch",
  "suggestions.commonFaults",
  "suggestions.safeDrive",
  "suggestions.fixProblem",
  "suggestions.dtcExample",
] as const;

export function AdvisorChat({
  vehicleId,
  locale,
  initialMessages,
  initialQuota,
  tall = false,
  vehicleLabel,
}: AdvisorChatProps) {
  const t = useTranslations("advisor");
  const [messages, setMessages] = useState(initialMessages);
  const [quota, setQuota] = useState(initialQuota);
  const [question, setQuestion] = useState("");
  const [dtcCode, setDtcCode] = useState("");
  const [state, formAction, pending] = useActionState(
    askAdvisorAction,
    initialState,
  );
  const bottomRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages, vehicleId]);

  useEffect(() => {
    setQuota(initialQuota);
  }, [initialQuota]);

  useEffect(() => {
    if (!state) return;
    if ("messages" in state && state.messages) {
      setMessages(state.messages);
    }
    if ("quota" in state && state.quota) {
      setQuota(state.quota);
    }
    if (state.ok) {
      setQuestion("");
      setDtcCode("");
    }
  }, [state]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, pending]);

  const limited = quota.remaining <= 0;

  function analyzeDtc() {
    const code = dtcCode.trim().toUpperCase();
    if (!code || pending) return;
    const prompt = t("dtcPrompt", { code });
    setQuestion(prompt);
    // Submit on next tick so controlled textarea has the new value.
    queueMicrotask(() => {
      const form = formRef.current;
      if (!form) return;
      const q = form.elements.namedItem("question") as HTMLTextAreaElement | null;
      if (q) q.value = prompt;
      form.requestSubmit();
    });
  }

  return (
    <div className="dash-card rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="min-w-0">
          {vehicleLabel ? (
            <p className="truncate text-sm font-medium text-foreground">
              {t("usingVehicle", { vehicle: vehicleLabel })}
            </p>
          ) : null}
          <p className={`text-sm text-muted ${vehicleLabel ? "mt-0.5" : ""}`}>
            {t("quota", {
              remaining: quota.remaining,
              limit: quota.limit,
              plan: t(`plans.${quota.plan}`),
            })}
          </p>
        </div>
        {quota.advanced ? (
          <span className="rounded bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent">
            {t("advancedBadge")}
          </span>
        ) : null}
      </div>

      <div className="border-b border-border px-4 py-2">
        <p className="text-[10px] font-semibold tracking-wide text-accent uppercase">
          {t("contextBadge")}
        </p>
        <p className="mt-0.5 text-xs text-muted">{t("basedOnData")}</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border px-4 py-3">
        <span className="w-full text-[10px] font-semibold tracking-wide text-muted uppercase">
          {t("urgencyLegend")}
        </span>
        <span className="text-xs text-foreground">{t("urgency.low")}</span>
        <span className="text-xs text-foreground">{t("urgency.medium")}</span>
        <span className="text-xs text-foreground">{t("urgency.high")}</span>
      </div>

      <div
        className={`flex flex-col gap-3 overflow-y-auto px-4 py-4 ${
          tall ? "max-h-[28rem] min-h-[16rem]" : "max-h-80"
        }`}
      >
        {messages.length === 0 ? (
          <p className="text-sm text-muted">{t("empty")}</p>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={
                m.role === "user"
                  ? "content-enter ml-8 rounded-lg bg-accent/10 px-3 py-2 text-sm text-foreground"
                  : "content-enter mr-4 whitespace-pre-wrap rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              }
            >
              <p className="mb-1 text-[10px] font-semibold tracking-wide text-muted uppercase">
                {m.role === "user" ? t("you") : t("assistant")}
              </p>
              {m.content}
            </div>
          ))
        )}
        {pending ? (
          <p className="content-enter text-sm text-muted">{t("thinking")}</p>
        ) : null}
        <div ref={bottomRef} />
      </div>

      {limited ? (
        <div className="border-t border-border px-4 py-4">
          <p className="text-sm text-foreground">{t("limitReached")}</p>
          <p className="mt-1 text-sm text-muted">{t("limitHint")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              href="/app/profile"
              className="btn-primary"
            >
              {t("upgradeCta")}
            </Link>
            <Link
              href="/#pricing"
              className="rounded border border-border px-3 py-2 text-sm font-medium text-foreground hover:border-steel/40"
            >
              {t("seePlans")}
            </Link>
          </div>
        </div>
      ) : (
        <form
          ref={formRef}
          action={formAction}
          className="border-t border-border px-4 py-4"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="vehicleId" value={vehicleId} />

          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTION_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                disabled={pending}
                onClick={() => setQuestion(t(key))}
                className="rounded border border-border px-2.5 py-1 text-xs text-foreground hover:border-accent/50 hover:text-accent disabled:opacity-60"
              >
                {t(key)}
              </button>
            ))}
          </div>

          <div className="mb-3 flex flex-wrap items-end gap-2">
            <div className="flex min-w-[8rem] flex-1 flex-col gap-1">
              <label
                htmlFor="dtc-code"
                className="text-xs font-medium text-muted"
              >
                {t("dtcLabel")}
              </label>
              <input
                id="dtc-code"
                value={dtcCode}
                onChange={(e) => setDtcCode(e.target.value)}
                placeholder={t("dtcPlaceholder")}
                className="rounded border border-border bg-background px-3 py-2 text-sm uppercase outline-none focus:border-accent"
                disabled={pending}
                maxLength={16}
              />
            </div>
            <button
              type="button"
              onClick={analyzeDtc}
              disabled={pending || !dtcCode.trim()}
              className="rounded border border-border px-3 py-2 text-sm font-medium text-foreground hover:border-steel/40 disabled:opacity-60"
            >
              {t("analyzeDtc")}
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="advisor-question" className="sr-only">
              {t("questionLabel")}
            </label>
            <textarea
              id="advisor-question"
              name="question"
              rows={tall ? 4 : 3}
              required
              maxLength={2000}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={t("suggestions.check")}
              className="w-full resize-y rounded border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
              disabled={pending}
            />
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="submit"
                disabled={pending || !question.trim()}
                className="btn-primary"
              >
                {pending ? t("sending") : t("send")}
              </button>
            </div>
          </div>
        </form>
      )}

      {state && !state.ok && state.error ? (
        <p
          className="border-t border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <p className="border-t border-border px-4 py-2 text-xs text-muted">
        {t("disclaimer")}
      </p>
    </div>
  );
}
