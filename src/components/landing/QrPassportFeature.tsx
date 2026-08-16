import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import {
  QrCode,
  Gauge,
  Wrench,
  FileText,
  CalendarClock,
  ShieldCheck,
} from "lucide-react";

/** Major QR Vehicle Passport feature — early on the landing page. */
export async function QrPassportFeature() {
  const t = await getTranslations("qrPassportFeature");
  const highlights = t.raw("highlights") as string[];
  const services = t.raw("preview.serviceRows") as {
    date: string;
    work: string;
    km: string;
  }[];

  return (
    <section
      id="qr-passport"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div
        className="pointer-events-none absolute inset-0 landing-radial opacity-70"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:gap-12 md:px-8 md:py-24">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
          <ul className="mt-6 space-y-2.5">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground/85"
              >
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  strokeWidth={2}
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register?intent=driver"
              className="btn-primary px-6 py-3.5"
            >
              {t("primaryCta")}
              <span className="btn-arrow" aria-hidden>
                →
              </span>
            </Link>
            <Link
              href="/sample"
              className="btn-ghost border-border px-6 py-3.5 text-foreground hover:border-accent/40 hover:bg-accent/5 dark:border-white/20 dark:text-white"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <div
            className="dash-card relative overflow-hidden rounded-2xl p-5 sm:p-6"
            aria-hidden
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
                  {t("preview.badge")}
                </p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                  {t("preview.vehicle")}
                </p>
                <p className="mt-1 text-sm text-white/50">{t("preview.meta")}</p>
              </div>
              <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-xl border border-accent/35 bg-accent/10 p-2">
                <QrCode className="h-12 w-12 text-accent" strokeWidth={1.5} />
                <span className="mt-1 text-[9px] font-semibold tracking-wide text-sky-200/80 uppercase">
                  {t("preview.qrLabel")}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
              <Mini
                Icon={Gauge}
                label={t("preview.mileage")}
                value={t("preview.mileageValue")}
              />
              <Mini
                Icon={Wrench}
                label={t("preview.servicesLabel")}
                value={t("preview.servicesCount")}
              />
              <Mini
                Icon={FileText}
                label={t("preview.documents")}
                value={t("preview.documentsCount")}
              />
            </div>

            <div className="mt-5">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70">
                <CalendarClock className="h-3.5 w-3.5 text-accent" />
                {t("preview.timeline")}
              </p>
              <ul className="mt-3 divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.03]">
                {services.map((row) => (
                  <li
                    key={`${row.date}-${row.work}`}
                    className="grid grid-cols-[4rem_1fr_auto] gap-2 px-3 py-2.5 text-xs sm:text-sm"
                  >
                    <span className="text-white/45">{row.date}</span>
                    <span className="font-medium text-white/90">{row.work}</span>
                    <span className="tabular-nums text-white/45">{row.km}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-white/45">
              {t("preview.privacyNote")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Mini({
  Icon,
  label,
  value,
}: {
  Icon: typeof Gauge;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.035] p-2.5">
      <Icon className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
      <p className="mt-1.5 text-[10px] text-white/40">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
