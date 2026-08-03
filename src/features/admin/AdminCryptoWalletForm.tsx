"use client";

import {
  CRYPTO_WALLET_OPTIONS,
  type CryptoWalletOptionId,
} from "@/features/billing/crypto-wallet-options";
import { adminUpdateCryptoWalletAction } from "@/features/admin/actions";

const fieldClass =
  "mt-1 w-full rounded-md border border-border bg-background px-3 py-2 font-mono text-sm text-foreground outline-none focus:border-accent";

type Props = {
  locale: string;
  canEdit: boolean;
  enabled: boolean;
  contactEmail: string;
  source: "database" | "env" | "none";
  wallets: Partial<Record<CryptoWalletOptionId, string>>;
  labels: {
    title: string;
    hint: string;
    enabled: string;
    contactEmail: string;
    address: string;
    save: string;
    saved: string;
    status: string;
    sourceNone: string;
    sourceEnv: string;
    sourceDb: string;
    optionLabels: Record<string, string>;
  };
  saved?: boolean;
};

export function AdminCryptoWalletForm({
  locale,
  canEdit,
  enabled,
  contactEmail,
  source,
  wallets,
  labels,
  saved,
}: Props) {
  const sourceLabel =
    source === "database"
      ? labels.sourceDb
      : source === "env"
        ? labels.sourceEnv
        : labels.sourceNone;

  return (
    <form
      action={adminUpdateCryptoWalletAction}
      className="mt-8 rounded-lg border border-border bg-surface p-5"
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

      <label className="mt-5 flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          name="enabled"
          value="1"
          defaultChecked={enabled}
          disabled={!canEdit}
          className="size-4 rounded border-border"
        />
        {labels.enabled}
      </label>

      <div className="mt-4">
        <label
          htmlFor="cryptoContactEmail"
          className="text-sm font-medium text-foreground"
        >
          {labels.contactEmail}
        </label>
        <input
          id="cryptoContactEmail"
          name="contactEmail"
          type="email"
          defaultValue={contactEmail || "office@carcaredigital.com"}
          placeholder="office@carcaredigital.com"
          disabled={!canEdit}
          className={fieldClass}
        />
        <p className="mt-1 text-xs text-muted">
          Public “I paid” mailto — use office@carcaredigital.com only (personal
          Gmail is blocked).
        </p>
      </div>

      <div className="mt-5 grid gap-4">
        {CRYPTO_WALLET_OPTIONS.map((opt) => (
          <div key={opt.id}>
            <label
              htmlFor={`wallet_${opt.id}`}
              className="text-sm font-medium text-foreground"
            >
              {labels.optionLabels[opt.id] ?? `${opt.asset} (${opt.network})`}
            </label>
            <p className="text-xs text-muted">
              {labels.address} · {opt.asset} / {opt.network}
            </p>
            <input
              id={`wallet_${opt.id}`}
              name={`wallet_${opt.id}`}
              type="text"
              autoComplete="off"
              spellCheck={false}
              placeholder={opt.placeholder}
              defaultValue={wallets[opt.id] ?? ""}
              disabled={!canEdit}
              className={fieldClass}
            />
          </div>
        ))}
      </div>

      {canEdit ? (
        <button
          type="submit"
          className="btn-primary mt-6"
        >
          {labels.save}
        </button>
      ) : null}
    </form>
  );
}
