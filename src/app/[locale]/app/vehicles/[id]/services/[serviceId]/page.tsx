import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import {
  getServiceForUser,
} from "@/features/service-book/service";
import {
  deleteServiceAction,
  setVerificationAction,
} from "@/features/service-book/actions";
import { VerificationBadge } from "@/features/service-book/VerificationBadge";
import { isVerificationStatus } from "@/features/service-book/verification";
import { VERIFICATION_STATUSES } from "@/lib/db/schema/service-records";
import { toPrivateFileUrl } from "@/lib/storage/media-visibility";
import { toBcp47 } from "@/lib/i18n/locale";

type PageProps = {
  params: Promise<{ locale: string; id: string; serviceId: string }>;
};

export default async function ServiceDetailPage({ params }: PageProps) {
  const { locale, id, serviceId } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) notFound();

  const service = await getServiceForUser(user.id, serviceId);
  if (!service || service.vehicleId !== vehicle.id) notFound();

  const t = await getTranslations("services");
  const dateLabel = new Intl.DateTimeFormat(
    toBcp47(locale),
    { day: "numeric", month: "long", year: "numeric" },
  ).format(new Date(service.servedAt));

  const images = service.attachments.filter((a) => a.kind === "image");
  const pdfs = service.attachments.filter((a) => a.kind === "pdf");
  const status = isVerificationStatus(service.verificationStatus)
    ? service.verificationStatus
    : "unverified";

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
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
              {t(`types.${service.type}`)}
            </p>
            <VerificationBadge
              status={status}
              label={t(`verification.${status}`)}
              size="md"
            />
          </div>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
            {t(`types.${service.type}`)}
          </h1>
          <p className="mt-2 text-muted">
            {dateLabel}
            {service.odometerKm != null
              ? ` · ${service.odometerKm.toLocaleString(locale)} km`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/app/vehicles/${vehicle.id}/services/${service.id}/edit`}
            className="rounded bg-steel px-4 py-2.5 text-sm font-semibold text-hero-ink hover:brightness-125"
          >
            {t("edit")}
          </Link>
          <form action={deleteServiceAction}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="vehicleId" value={vehicle.id} />
            <input type="hidden" name="serviceId" value={service.id} />
            <button
              type="submit"
              className="rounded border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
            >
              {t("delete")}
            </button>
          </form>
        </div>
      </div>

      <dl className="mt-8 divide-y divide-border dash-card rounded-xl">
        {[
          {
            label: t("fields.verification"),
            value: t(`verification.${status}`),
          },
          {
            label: t("fields.workshop"),
            value: service.workshop || "—",
          },
          {
            label: t("fields.cost"),
            value: service.costTotal
              ? Number(service.costTotal).toLocaleString(locale, {
                  style: "currency",
                  currency: service.currency || "EUR",
                })
              : "—",
          },
          {
            label: t("fields.description"),
            value: service.notes || "—",
          },
        ].map((row) => (
          <div
            key={row.label}
            className="grid gap-1 px-4 py-3 text-sm md:grid-cols-[10rem_1fr] md:gap-3"
          >
            <dt className="text-muted">{row.label}</dt>
            <dd className="font-medium whitespace-pre-wrap text-foreground">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 dash-card rounded-xl p-4">
        <p className="text-sm font-medium text-foreground">
          {t("verificationActions")}
        </p>
        <p className="mt-1 text-xs text-muted">{t("verificationHint")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {VERIFICATION_STATUSES.map((item) => (
            <form key={item} action={setVerificationAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="vehicleId" value={vehicle.id} />
              <input type="hidden" name="serviceId" value={service.id} />
              <input type="hidden" name="verificationStatus" value={item} />
              <button
                type="submit"
                disabled={status === item}
                className="rounded border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:border-steel/40 disabled:opacity-50"
              >
                {t(`verification.${item}`)}
              </button>
            </form>
          ))}
        </div>
      </section>

      {service.parts.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
            {t("partsTitle")}
          </h2>
          <ul className="mt-3 divide-y divide-border dash-card rounded-xl">
            {service.parts.map((part) => (
              <li
                key={part.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-foreground">{part.name}</p>
                  {part.partNumber ? (
                    <p className="text-muted">{part.partNumber}</p>
                  ) : null}
                </div>
                <p className="text-muted">
                  ×{part.quantity}
                  {part.unitCost
                    ? ` · ${Number(part.unitCost).toLocaleString(locale, {
                        style: "currency",
                        currency: service.currency || "EUR",
                      })}`
                    : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {images.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
            {t("fields.images")}
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((image) => (
              <a
                key={image.id}
                href={toPrivateFileUrl(image.url) ?? image.url}
                target="_blank"
                rel="noreferrer"
                className="overflow-hidden rounded-lg border border-border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={toPrivateFileUrl(image.url) ?? image.url}
                  alt={image.fileName ?? ""}
                  className="aspect-square w-full object-cover"
                />
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {pdfs.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
            {t("fields.pdf")}
          </h2>
          <ul className="mt-3 space-y-2">
            {pdfs.map((pdf) => (
              <li key={pdf.id}>
                <a
                  href={toPrivateFileUrl(pdf.url) ?? pdf.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex rounded border border-border bg-surface px-4 py-2.5 text-sm font-medium text-accent hover:border-accent"
                >
                  {pdf.fileName || "receipt.pdf"}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
