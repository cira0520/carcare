"use client";

import { useActionState, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { DOCUMENT_TYPES } from "@/lib/db/schema/vehicle-documents";
import {
  uploadDocumentAction,
  type DocumentActionState,
} from "./actions";
import { allowedMimesForType } from "./mime";
import type { DocumentType } from "@/lib/db/schema/vehicle-documents";

const initialState: DocumentActionState = { ok: false };

type DocumentUploadFormProps = {
  vehicleId: string;
};

export function DocumentUploadForm({ vehicleId }: DocumentUploadFormProps) {
  const t = useTranslations("documents");
  const locale = useLocale();
  const [state, action, pending] = useActionState(
    uploadDocumentAction,
    initialState,
  );
  const [type, setType] = useState<DocumentType>("receipt_pdf");

  const accept = useMemo(() => {
    const mimes = allowedMimesForType(type);
    return Array.from(mimes).join(",");
  }, [type]);

  return (
    <form action={action} className="flex max-w-xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="vehicleId" value={vehicleId} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="type" className="text-sm font-medium text-foreground">
          {t("fields.type")}
        </label>
        <select
          id="type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value as DocumentType)}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        >
          {DOCUMENT_TYPES.map((item) => (
            <option key={item} value={item}>
              {t(`types.${item}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="title" className="text-sm font-medium text-foreground">
          {t("fields.title")}
        </label>
        <input
          id="title"
          name="title"
          type="text"
          placeholder={t("titlePlaceholder")}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="file" className="text-sm font-medium text-foreground">
          {t("fields.file")}
        </label>
        <input
          id="file"
          name="file"
          type="file"
          required
          accept={accept}
          className="rounded border border-border bg-surface px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-steel file:px-3 file:py-1.5 file:text-sm file:text-hero-ink"
        />
        <p className="text-xs text-muted">{t(`hints.${type}`)}</p>
      </div>

      {state.error ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-fit rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {pending ? t("uploading") : t("upload")}
      </button>
    </form>
  );
}
