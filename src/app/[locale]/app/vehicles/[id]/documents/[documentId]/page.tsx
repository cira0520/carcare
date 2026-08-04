import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import {
  getDocumentForUser,
} from "@/features/documents/service";
import { deleteDocumentAction } from "@/features/documents/actions";
import { toPrivateFileUrl } from "@/lib/storage/media-visibility";
import { toBcp47 } from "@/lib/i18n/locale";

type PageProps = {
  params: Promise<{ locale: string; id: string; documentId: string }>;
};

export default async function DocumentPreviewPage({ params }: PageProps) {
  const { locale, id, documentId } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const doc = await getDocumentForUser(user.id, documentId);
  if (!doc || doc.vehicleId !== vehicle.id) notFound();

  const t = await getTranslations("documents");
  const fileUrl = toPrivateFileUrl(doc.url) ?? doc.url;
  const isImage = doc.mime.startsWith("image/");
  const isPdf = doc.mime === "application/pdf";
  const created = new Intl.DateTimeFormat(
    toBcp47(locale),
    { day: "numeric", month: "long", year: "numeric" },
  ).format(new Date(doc.createdAt));

  return (
    <div>
      <Link
        href={`/app/vehicles/${vehicle.id}`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {vehicle.make} {vehicle.model}
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
            {t(`types.${doc.type}`)}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {doc.title || doc.fileName || t(`types.${doc.type}`)}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {created}
            {doc.fileName ? ` · ${doc.fileName}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={fileUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink hover:brightness-125"
          >
            {t("openOriginal")}
          </a>
          <form action={deleteDocumentAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="vehicleId" value={vehicle.id} />
            <input type="hidden" name="documentId" value={doc.id} />
            <button
              type="submit"
              className="rounded border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              {t("delete")}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-8 overflow-hidden dash-card rounded-xl">
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fileUrl}
            alt={doc.title || doc.fileName || ""}
            className="mx-auto max-h-[75vh] w-auto object-contain p-4"
          />
        ) : isPdf ? (
          <iframe
            title={doc.title || doc.fileName || "PDF"}
            src={fileUrl}
            className="h-[75vh] w-full bg-background"
          />
        ) : (
          <div className="px-6 py-16 text-center text-muted">
            {t("previewUnavailable")}{" "}
            <a href={fileUrl} className="font-medium text-accent underline">
              {t("openOriginal")}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
