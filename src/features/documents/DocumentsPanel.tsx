import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { VehicleDocument } from "@/lib/db/schema";
import { toPrivateFileUrl } from "@/lib/storage/media-visibility";
import { deleteDocumentAction } from "./actions";
import { toBcp47 } from "@/lib/i18n/locale";

type DocumentsPanelProps = {
  vehicleId: string;
  documents: VehicleDocument[];
  locale: string;
};

function formatBytes(size: number | null, locale: string) {
  if (!size) return "—";
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export async function DocumentsPanel({
  vehicleId,
  documents,
  locale,
}: DocumentsPanelProps) {
  const t = await getTranslations("documents");

  return (
    <section className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
        </div>
        <Link
          href={`/app/vehicles/${vehicleId}/documents/new`}
          className="rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink transition hover:brightness-125"
        >
          {t("upload")}
        </Link>
      </div>

      {documents.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
          <p className="font-medium text-foreground">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden dash-card rounded-xl">
          {documents.map((doc) => {
            const isImage = doc.mime.startsWith("image/");
            const created = new Intl.DateTimeFormat(
              toBcp47(locale),
              { day: "numeric", month: "short", year: "numeric" },
            ).format(new Date(doc.createdAt));

            return (
              <li
                key={doc.id}
                className="flex flex-wrap items-center gap-4 px-4 py-3 md:px-5"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-border bg-background">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={toPrivateFileUrl(doc.url) ?? doc.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs font-semibold tracking-wide text-muted">
                      PDF
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {doc.title || doc.fileName || t(`types.${doc.type}`)}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">
                    {t(`types.${doc.type}`)} · {created} ·{" "}
                    {formatBytes(doc.sizeBytes, locale)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/app/vehicles/${vehicleId}/documents/${doc.id}`}
                    className="rounded border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-steel/40"
                  >
                    {t("preview")}
                  </Link>
                  <form action={deleteDocumentAction}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="vehicleId" value={vehicleId} />
                    <input type="hidden" name="documentId" value={doc.id} />
                    <button
                      type="submit"
                      className="rounded border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-100"
                    >
                      {t("delete")}
                    </button>
                  </form>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
