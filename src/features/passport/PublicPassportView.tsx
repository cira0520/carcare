import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { SERVICE_TYPES } from "@/lib/db/schema/service-records";
import { REMINDER_TYPES } from "@/lib/db/schema/maintenance-reminders";
import type { PublicPassport } from "./service";
import {
  HistoryTrustMeter,
  VerificationBadge,
} from "@/features/service-book/VerificationBadge";
import {
  computeHistoryTrust,
  isVerificationStatus,
} from "@/features/service-book/verification";
import type { VerificationStatus } from "@/lib/db/schema/service-records";
import { VERIFICATION_STATUSES } from "@/lib/db/schema/service-records";
import { toBcp47 } from "@/lib/i18n/locale";
import {
  Calendar,
  Camera,
  Car,
  Cog,
  FileText,
  Fuel,
  Gauge,
  Hash,
  ShieldCheck,
  Wrench,
  Zap,
} from "lucide-react";

type PublicPassportViewProps = {
  passport: PublicPassport;
  locale: string;
  isDemo?: boolean;
};

function isServiceType(value: string): value is (typeof SERVICE_TYPES)[number] {
  return (SERVICE_TYPES as readonly string[]).includes(value);
}

function isReminderType(
  value: string,
): value is (typeof REMINDER_TYPES)[number] {
  return (REMINDER_TYPES as readonly string[]).includes(value);
}

export async function PublicPassportView({
  passport,
  locale,
  isDemo = false,
}: PublicPassportViewProps) {
  const t = await getTranslations("passport");
  const demoKey = passport.demoVehicleKey;
  const td = demoKey
    ? await getTranslations({ locale, namespace: "passport.demo" })
    : null;
  const tv = await getTranslations("vehicles");
  const ts = await getTranslations("services");
  const tr = await getTranslations("reminders");
  const { vehicle } = passport;
  const trust = computeHistoryTrust(
    passport.services.map((s) => s.verificationStatus),
  );
  const trustLegend = Object.fromEntries(
    VERIFICATION_STATUSES.map((status) => [
      status,
      ts(`verification.${status}`),
    ]),
  ) as Record<VerificationStatus, string>;

  const specs: { label: string; value: string; Icon: typeof Calendar }[] = [
    { label: tv("fields.year"), value: String(vehicle.year), Icon: Calendar },
    { label: tv("fields.engine"), value: vehicle.engine || "—", Icon: Cog },
    {
      label: tv("fields.bodyType"),
      value: vehicle.bodyType
        ? tv(`bodyType.${vehicle.bodyType}`)
        : "—",
      Icon: Car,
    },
    { label: tv("fields.fuel"), value: tv(`fuel.${vehicle.fuel}`), Icon: Fuel },
    {
      label: tv("fields.transmission"),
      value: tv(`transmission.${vehicle.transmission}`),
      Icon: Cog,
    },
    {
      label: tv("fields.powerHp"),
      value: vehicle.powerHp ? `${vehicle.powerHp} HP` : "—",
      Icon: Zap,
    },
    { label: tv("fields.vin"), value: vehicle.vinMasked || "—", Icon: Hash },
    {
      label: tv("fields.currentKm"),
      value: `${vehicle.currentKm.toLocaleString(locale)} km`,
      Icon: Gauge,
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <BrandLogo variant="header" tone="onLight" />
          <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
            {t("publicBadge")}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-5 md:px-8 md:py-10">
        {isDemo && td && demoKey ? (
          <div className="mb-8 space-y-4">
            <div className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
              <p className="font-semibold text-accent">{t("demoBannerTitle")}</p>
              <p className="mt-1 text-muted">{t("demoBannerBody")}</p>
              <Link
                href="/demo"
                className="mt-3 inline-flex text-sm font-medium text-accent underline"
              >
                {t("demoBannerCta")}
              </Link>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="dash-card rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-5 w-5" strokeWidth={2} aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs font-semibold tracking-[0.14em] text-emerald-600 uppercase dark:text-emerald-400">
                      {td(`${demoKey}.verifiedBadge`)}
                    </p>
                    <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold text-foreground">
                      {td(`${demoKey}.verifiedTitle`)}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {td(`${demoKey}.verifiedBody`)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="dash-card rounded-xl p-5">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-accent" strokeWidth={2} aria-hidden />
                  <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                    {td("documentsTitle")}
                  </p>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-muted">
                  {(td.raw(`${demoKey}.documents`) as string[]).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}
        <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {vehicle.make} {vehicle.model}
        </h1>
        <p className="mt-2 text-muted">
          {vehicle.year} · {vehicle.currentKm.toLocaleString(locale)} km ·{" "}
          {t("buyerHint")}
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <div className="overflow-hidden dash-card rounded-xl">
            {vehicle.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={vehicle.photoUrl}
                alt={`${vehicle.make} ${vehicle.model}`}
                className="aspect-[16/10] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center text-sm text-muted">
                {tv("noPhoto")}
              </div>
            )}
          </div>

          <section>
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
              {t("sections.basics")}
            </h2>
            <dl className="mt-4 divide-y divide-border dash-card rounded-xl">
              {specs.map(({ label, value, Icon }) => (
                <div
                  key={label}
                  className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 text-sm sm:grid-cols-[10rem_1fr]"
                >
                  <dt className="flex items-center gap-2 text-muted">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-accent/80" strokeWidth={2} aria-hidden />
                    {label}
                  </dt>
                  <dd className="font-medium text-foreground sm:col-start-2">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <div className="mt-8">
          <HistoryTrustMeter
            trust={trust}
            title={ts("trust.title")}
            subtitle={ts("trust.subtitle")}
            scoreLabel={
              trust.total === 0
                ? ts("trust.empty")
                : ts("trust.scoreLabel", { count: trust.total })
            }
            levelLabel={ts(`trust.levels.${trust.level}`)}
            legend={trustLegend}
          />
        </div>

        {isDemo && td && demoKey ? (
          <section className="mt-8 overflow-hidden rounded-xl border border-accent/25 bg-gradient-to-br from-accent/15 to-transparent p-6 md:p-7">
            <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
              {td("recommendationTitle")}
            </p>
            <p className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground">
              {td(`${demoKey}.recommendationVerdict`)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {td(`${demoKey}.recommendationBody`)}
            </p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {(td.raw(`${demoKey}.highlights`) as string[]).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-lg border border-border/80 bg-background/60 px-3 py-2.5 text-sm text-foreground"
                >
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" strokeWidth={2} aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground">
            {t("sections.mileage")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("mileageSubtitle")}</p>
          {passport.mileageLog.length === 0 ? (
            <p className="mt-6 text-sm text-muted">{t("emptyMileage")}</p>
          ) : (
            <ul className="mt-6 divide-y divide-border overflow-hidden dash-card rounded-xl">
              {passport.mileageLog.map((entry, index) => (
                <li
                  key={`${entry.date}-${entry.km}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                >
                  <span className="text-muted">
                    {entry.label === "current"
                      ? t("currentMileage")
                      : isServiceType(entry.label)
                        ? ts(`types.${entry.label}`)
                        : entry.label}
                    {" · "}
                    {new Intl.DateTimeFormat(
                      toBcp47(locale),
                      { day: "numeric", month: "short", year: "numeric" },
                    ).format(new Date(entry.date))}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {entry.km.toLocaleString(locale)} km
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground">
            {t("sections.service")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("serviceSubtitle")}</p>
          {passport.services.length === 0 ? (
            <p className="mt-6 text-sm text-muted">{t("emptyService")}</p>
          ) : (
            <ol className="relative mt-6 space-y-0 border-l border-steel/25 pl-6 md:pl-8">
              {passport.services.map((service) => {
                const dateLabel = new Intl.DateTimeFormat(
                  toBcp47(locale),
                  { day: "numeric", month: "short", year: "numeric" },
                ).format(new Date(service.servedAt));

                return (
                  <li key={service.id} className="relative pb-8 last:pb-0">
                    <span
                      className="absolute top-1.5 -left-[1.91rem] h-3.5 w-3.5 rounded-full border-2 border-accent bg-surface md:-left-[2.16rem]"
                      aria-hidden
                    />
                    <div className="dash-card rounded-xl p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                              {isServiceType(service.type)
                                ? ts(`types.${service.type}`)
                                : service.type}
                            </p>
                            <VerificationBadge
                              status={
                                isVerificationStatus(service.verificationStatus)
                                  ? service.verificationStatus
                                  : "unverified"
                              }
                              label={ts(
                                `verification.${
                                  isVerificationStatus(service.verificationStatus)
                                    ? service.verificationStatus
                                    : "unverified"
                                }`,
                              )}
                            />
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                            <span>{dateLabel}</span>
                            {service.odometerKm != null ? (
                              <span className="inline-flex items-center gap-1">
                                <Gauge className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                                {service.odometerKm.toLocaleString(locale)} km
                              </span>
                            ) : null}
                            {service.workshop ? (
                              <span className="inline-flex items-center gap-1">
                                <Wrench className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                                {service.workshop}
                              </span>
                            ) : null}
                            {service.imageCount > 0 ? (
                              <span className="inline-flex items-center gap-1 rounded bg-background px-1.5 py-0.5 text-xs">
                                <Camera className="h-3 w-3" strokeWidth={2} aria-hidden />
                                {t("photoCount", { count: service.imageCount })}
                              </span>
                            ) : null}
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
                          {service.parts.map((part, i) => (
                            <li
                              key={`${part.name}-${i}`}
                              className="rounded border border-border px-2 py-1 text-xs text-muted"
                            >
                              {part.name}
                              {part.partNumber ? ` · ${part.partNumber}` : ""}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        <section className="mt-12">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-foreground">
            {t("sections.maintenance")}
          </h2>
          <p className="mt-1 text-sm text-muted">{t("maintenanceSubtitle")}</p>
          {passport.reminders.length === 0 ? (
            <p className="mt-6 text-sm text-muted">{t("emptyMaintenance")}</p>
          ) : (
            <ul className="mt-6 divide-y divide-border overflow-hidden dash-card rounded-xl">
              {passport.reminders.map((item) => {
                const title =
                  item.title?.trim() ||
                  (isReminderType(item.type)
                    ? tr(`types.${item.type}`)
                    : item.type);
                const meta: string[] = [];
                if (item.dueDate) meta.push(item.dueDate);
                if (item.dueKm != null) {
                  meta.push(`${item.dueKm.toLocaleString(locale)} km`);
                }

                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {meta.join(" · ") || tr(`triggers.${item.triggerMode}`)}
                      </p>
                    </div>
                    <span className="rounded bg-background px-2 py-0.5 text-xs font-medium text-muted">
                      {tr(`urgency.${item.urgency}`)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <footer className="mt-16 border-t border-border pt-6 text-center text-sm text-muted">
          <p>{t("footerTrust")}</p>
          <Link href="/" className="mt-2 inline-block font-medium text-accent">
            CarCare Digital
          </Link>
        </footer>
      </main>
    </div>
  );
}
