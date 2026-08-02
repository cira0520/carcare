"use client";

import { AI_PROVIDER_PRESETS } from "@/features/advisor/ai-presets";
import { adminUpdateAiConfigAction } from "@/features/admin/actions";

const fieldClass =
  "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent";

type Props = {
  locale: string;
  canEdit: boolean;
  status: {
    source: "database" | "env" | "none";
    apiKeyHint: string | null;
    envConfigured: boolean;
    dbConfigured: boolean;
    baseUrl: string;
    model: string;
    temperature: number;
  };
  labels: {
    title: string;
    hint: string;
    apiKey: string;
    apiKeyPlaceholder: string;
    clearKey: string;
    baseUrl: string;
    model: string;
    temperature: string;
    presets: string;
    status: string;
    sourceNone: string;
    sourceEnv: string;
    sourceDb: string;
    save: string;
    saved: string;
  };
  saved?: boolean;
};

export function AdminAiConfigForm({
  locale,
  canEdit,
  status,
  labels,
  saved,
}: Props) {
  const sourceLabel =
    status.source === "database"
      ? labels.sourceDb
      : status.source === "env"
        ? labels.sourceEnv
        : labels.sourceNone;

  return (
    <form
      action={adminUpdateAiConfigAction}
      className="rounded-lg border border-border bg-surface p-5"
    >
      <input type="hidden" name="locale" value={locale} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            {labels.title}
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-muted">{labels.hint}</p>
        </div>
        <p className="rounded-md border border-border bg-background px-3 py-1.5 text-xs text-muted">
          {labels.status}:{" "}
          <span className="font-medium text-foreground">{sourceLabel}</span>
          {status.apiKeyHint ? ` · ${status.apiKeyHint}` : ""}
        </p>
      </div>

      {saved ? (
        <p
          className="mt-4 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
        >
          {labels.saved}
        </p>
      ) : null}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <label htmlFor="apiKey" className="text-sm font-medium text-foreground">
            {labels.apiKey}
          </label>
          <input
            id="apiKey"
            name="apiKey"
            type="password"
            autoComplete="off"
            placeholder={labels.apiKeyPlaceholder}
            disabled={!canEdit}
            className={fieldClass}
          />
          {canEdit ? (
            <label className="mt-2 flex items-center gap-2 text-sm text-muted">
              <input
                type="checkbox"
                name="clearApiKey"
                value="1"
                className="size-4 rounded border-border"
              />
              {labels.clearKey}
            </label>
          ) : null}
        </div>

        <div className="md:col-span-2">
          <p className="text-sm font-medium text-foreground">{labels.presets}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AI_PROVIDER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                disabled={!canEdit}
                className="rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-accent disabled:opacity-50"
                onClick={() => {
                  const base = document.getElementById(
                    "baseUrl",
                  ) as HTMLInputElement | null;
                  const model = document.getElementById(
                    "model",
                  ) as HTMLInputElement | null;
                  if (base) base.value = preset.baseUrl;
                  if (model) model.value = preset.model;
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="baseUrl" className="text-sm font-medium text-foreground">
            {labels.baseUrl}
          </label>
          <input
            id="baseUrl"
            name="baseUrl"
            type="url"
            defaultValue={status.baseUrl}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>

        <div>
          <label htmlFor="model" className="text-sm font-medium text-foreground">
            {labels.model}
          </label>
          <input
            id="model"
            name="model"
            type="text"
            defaultValue={status.model}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="temperature"
            className="text-sm font-medium text-foreground"
          >
            {labels.temperature}
          </label>
          <input
            id="temperature"
            name="temperature"
            type="number"
            step="0.1"
            min="0"
            max="2"
            defaultValue={status.temperature}
            disabled={!canEdit}
            className={fieldClass}
          />
        </div>
      </div>

      {canEdit ? (
        <button
          type="submit"
          className="mt-6 rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-strong"
        >
          {labels.save}
        </button>
      ) : null}
    </form>
  );
}
