import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ServiceWithDetails } from "./service";
import { VerificationBadge } from "./VerificationBadge";
import { isVerificationStatus } from "./verification";
import { toPrivateFileUrl } from "@/lib/storage/media-visibility";
import { toBcp47 } from "@/lib/i18n/locale";

type ServiceTimelineProps = {
  vehicleId: string;
  services: ServiceWithDetails[];
  locale: string;
};

export async function ServiceTimeline({
  vehicleId,
  services,
  locale,
}: ServiceTimelineProps) {
  const t = await getTranslations("services");

  return (
    <section className="mt-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {t("timelineTitle")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("timelineSubtitle")}</p>
        </div>
        <Link
          href={`/app/vehicles/${vehicleId}/services/new`}
          className="btn-primary"
        >
          {t("add")}
        </Link>
      </div>

      {services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
          <p className="font-medium text-foreground">{t("emptyTitle")}</p>
          <p className="mt-2 text-sm text-muted">{t("emptyHint")}</p>
        </div>
      ) : (
        <ol className="relative space-y-0 border-l border-steel/25 pl-6 md:pl-8">
          {services.map((service) => {
            const images = service.attachments.filter((a) => a.kind === "image");
            const pdfs = service.attachments.filter((a) => a.kind === "pdf");
            const dateLabel = new Intl.DateTimeFormat(
              toBcp47(locale),
              { day: "numeric", month: "short", year: "numeric" },
            ).format(new Date(service.servedAt));
            const status = isVerificationStatus(service.verificationStatus)
              ? service.verificationStatus
              : "unverified";

            return (
              <li key={service.id} className="relative pb-10 last:pb-0">
                <span
                  className="absolute top-1.5 -left-[1.91rem] h-3.5 w-3.5 rounded-full border-2 border-accent bg-surface md:-left-[2.16rem]"
                  aria-hidden
                />
                <Link
                  href={`/app/vehicles/${vehicleId}/services/${service.id}`}
                  className="block dash-card rounded-xl p-5 transition-colors hover:border-steel/40"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                          {t.has(`types.${service.type}`)
                            ? t(`types.${service.type}`)
                            : service.type}
                        </p>
                        <VerificationBadge
                          status={status}
                          label={t(`verification.${status}`)}
                        />
                      </div>
                      <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
                        {t.has(`types.${service.type}`)
                          ? t(`types.${service.type}`)
                          : service.type}
                      </h3>
                      <p className="mt-1 text-sm text-muted">
                        {dateLabel}
                        {service.odometerKm != null
                          ? ` · ${service.odometerKm.toLocaleString(locale)} km`
                          : ""}
                        {service.workshop ? ` · ${service.workshop}` : ""}
                      </p>
                    </div>
                    {service.costTotal ? (
                      <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
                        {Number(service.costTotal).toLocaleString(locale, {
                          style: "currency",
                          currency: service.currency || "EUR",
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    ) : null}
                  </div>

                  {service.notes ? (
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {service.notes}
                    </p>
                  ) : null}

                  {service.parts.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {service.parts.map((part) => (
                        <li
                          key={part.id}
                          className="rounded bg-background px-2.5 py-1 text-xs text-muted"
                        >
                          {part.name}
                          {part.quantity ? ` ×${part.quantity}` : ""}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  {(images.length > 0 || pdfs.length > 0) && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {images.slice(0, 3).map((image) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          key={image.id}
                          src={toPrivateFileUrl(image.url) ?? image.url}
                          alt=""
                          className="h-14 w-14 rounded object-cover"
                        />
                      ))}
                      {pdfs.length > 0 ? (
                        <span className="text-xs font-medium text-accent">
                          PDF ×{pdfs.length}
                        </span>
                      ) : null}
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
