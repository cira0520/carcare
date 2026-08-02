"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  generateMessageAiAction,
  type CommActionState,
} from "./actions";
import { COMM_AI_TONES, COMM_TRANSLATE_LANGS } from "./ai-constants";

const initial: CommActionState = { ok: false };

type Props = {
  workshopId: string;
  locale: string;
  onInsert?: (text: string) => void;
};

export function CommAiAssist({ workshopId, locale, onInsert }: Props) {
  const t = useTranslations("communications.ai");
  const [state, formAction, pending] = useActionState(
    generateMessageAiAction,
    initial,
  );
  const [mode, setMode] = useState<"generate" | "rewrite" | "translate">(
    "generate",
  );

  useEffect(() => {
    if (state.ok && state.text && onInsert) {
      onInsert(state.text);
    }
  }, [state, onInsert]);

  return (
    <div className="space-y-3 rounded border border-border p-4">
      <p className="text-sm font-medium text-foreground">{t("title")}</p>
      <form action={formAction} className="space-y-2">
        <input type="hidden" name="workshopId" value={workshopId} />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="mode" value={mode} />
        <div className="flex flex-wrap gap-2">
          {(["generate", "rewrite", "translate"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded px-2 py-1 text-xs font-medium ${
                mode === m
                  ? "bg-accent text-white"
                  : "border border-border text-muted"
              }`}
            >
              {t(`mode.${m}`)}
            </button>
          ))}
        </div>
        {mode !== "translate" ? (
          <select
            name="tone"
            defaultValue="professional"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          >
            {COMM_AI_TONES.map((tone) => (
              <option key={tone} value={tone}>
                {t(`tone.${tone}`)}
              </option>
            ))}
          </select>
        ) : (
          <select
            name="targetLang"
            defaultValue="en"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          >
            {COMM_TRANSLATE_LANGS.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        )}
        <textarea
          name={mode === "generate" ? "prompt" : "text"}
          required
          rows={3}
          placeholder={t("placeholder")}
          className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-accent px-3 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {pending ? t("working") : t("run")}
        </button>
      </form>
      {state.error ? (
        <p className="text-sm text-red-600">{t(`errors.${state.error}` as "errors.server")}</p>
      ) : null}
      {state.ok && state.text ? (
        <div className="whitespace-pre-wrap rounded bg-surface p-3 text-sm text-foreground">
          {state.text}
        </div>
      ) : null}
    </div>
  );
}
