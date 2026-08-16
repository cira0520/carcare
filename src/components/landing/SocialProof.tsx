import { getTranslations } from "next-intl/server";
import { Car, Wrench, Building2 } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { DrawChart } from "@/components/ui/DrawChart";
import {
  buildLandingMetricCards,
  getLandingPublicMetrics,
} from "@/features/landing/public-metrics";

const USE_CASE_ICONS = [Car, Wrench, Building2] as const;

/** Hide zero / empty counters — they hurt trust on a young product. */
const MEANINGFUL_MIN = 5;

export async function SocialProof() {
  const t = await getTranslations("socialProof");
  const live = await getLandingPublicMetrics();
  const meaningful =
    live.accounts >= MEANINGFUL_MIN ||
    live.vehicles >= MEANINGFUL_MIN ||
    live.serviceRecords >= MEANINGFUL_MIN;

  const metrics = meaningful
    ? buildLandingMetricCards(live, {
        accounts: t("metricLabels.accounts"),
        vehicles: t("metricLabels.vehicles"),
        records: t("metricLabels.records"),
        workshops: t("metricLabels.workshops"),
        locales: t("metricLabels.locales"),
        freeVehicles: t("metricLabels.freeVehicles"),
        plusVehicles: t("metricLabels.plusVehicles"),
        plusAi: t("metricLabels.plusAi"),
      }).filter((m) => m.value > 0)
    : [];

  const useCases = t.raw("useCases") as {
    title: string;
    body: string;
  }[];

  return (
    <section className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section">
      <div
        className="pointer-events-none absolute inset-0 landing-radial opacity-70"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 landing-noise opacity-[0.03]"
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {metrics.length > 0 ? t("titleLive") : t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {metrics.length > 0 ? t("subtitleLive") : t("subtitle")}
          </p>
          <p className="mt-3 text-sm font-medium text-accent/90">
            {t("regions")}
          </p>
        </Reveal>

        {metrics.length > 0 ? (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m, i) => (
              <Reveal
                key={m.key}
                delay={i * 70}
                className="hover-glow landing-card rounded-2xl p-5"
              >
                <p className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground dark:text-white">
                  <CountUp
                    value={m.value}
                    prefix=""
                    suffix={m.suffix ?? ""}
                    durationMs={2000}
                  />
                </p>
                <p className="mt-2 text-sm text-muted dark:text-white/55">
                  {m.label}
                </p>
                {i === 0 ? (
                  <DrawChart className="mt-3 h-7 w-full text-accent" />
                ) : null}
              </Reveal>
            ))}
          </div>
        ) : null}

        <ul
          className="mt-10 grid gap-4 md:grid-cols-3"
          aria-label={t("useCasesLabel")}
        >
          {useCases.map((card, index) => {
            const Icon = USE_CASE_ICONS[index] ?? Car;
            return (
              <Reveal
                key={card.title}
                as="li"
                delay={index * 80}
                className="hover-glow landing-card flex h-full flex-col rounded-2xl p-6"
              >
                <span className="feature-icon inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border/70 bg-surface-elevated text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl font-semibold">
                  {card.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {card.body}
                </p>
              </Reveal>
            );
          })}
        </ul>

        {metrics.length > 0 ? (
          <Reveal delay={120}>
            <p className="mt-8 text-sm text-muted">{t("honestyNoteLive")}</p>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
