import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FolderOpen } from "lucide-react";
import type { VehicleDocument } from "@/lib/db/schema";
import { DOCUMENT_TYPES, type DocumentType } from "@/lib/db/constants/documents";
import { toPrivateFileUrl } from "@/lib/storage/media-visibility";
import { deleteDocumentAction } from "./actions";
import { toBcp47 } from "@/lib/i18n/locale";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";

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

  const byType = DOCUMENT_TYPES.map((type) => ({
    type,
    items: documents.filter((d) => d.type === type),
  }));

  const unknown = documents.filter(
    (d) => !DOCUMENT_TYPES.includes(d.type as DocumentType),
  );

  return (
    <section className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("vaultEyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {t("vaultTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("vaultSubtitle")}</p>
        </div>
        <Link
          href={`/app/vehicles/${vehicleId}/documents/new`}
          className="btn-primary"
        >
          {t("upload")}
        </Link>
      </div>

      {documents.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={t("emptyTitle")}
          description={t("emptyHint")}
          action={{
            href: `/app/vehicles/${vehicleId}/documents/new`,
            label: t("upload"),
          }}
        />
      ) : (
        <div className="space-y-8">
          {byType.map(({ type, items }) => (
            <div key={type}>
              <div className="mb-3 flex items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {t(`types.${type}`)}
                </h3>
                <Badge tone="neutral">{items.length}</Badge>
              </div>
              {items.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border/70 px-4 py-6 text-sm text-muted">
                  {t("categoryEmpty")}
                </p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden dash-card rounded-2xl">
                  {items.map((doc) => {
                    const isImage = doc.mime.startsWith("image/");
                    const created = new Intl.DateTimeFormat(toBcp47(locale), {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(doc.createdAt));

                    return (
                      <li
                        key={doc.id}
                        className="flex flex-wrap items-center gap-4 px-4 py-3 md:px-5"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border bg-background">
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
                            {created} · {formatBytes(doc.sizeBytes, locale)}
                          </p>
                        </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/app/vehicles/${vehicleId}/documents/${doc.id}`}
                          className="rounded-xl border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:border-accent/40"
                        >
                          {t("preview")}
                        </Link>
                        <form action={deleteDocumentAction}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="documentId" value={doc.id} />
                          <input type="hidden" name="vehicleId" value={vehicleId} />
                          <button
                            type="submit"
                            className="rounded-xl px-3 py-1.5 text-sm font-medium text-danger hover:bg-[var(--danger-bg)]"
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
            </div>
          ))}

          {unknown.length > 0 ? (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                {t("allCategories")}
              </h3>
              <ul className="divide-y divide-border overflow-hidden dash-card rounded-2xl">
                {unknown.map((doc) => (
                  <li key={doc.id} className="px-4 py-3 text-sm text-muted">
                    {doc.title || doc.fileName || doc.type}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
