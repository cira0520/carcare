import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { CountUp } from "@/components/ui/CountUp";
import { DrawChart } from "@/components/ui/DrawChart";
import {
  buildLandingMetricCards,
  getLandingPublicMetrics,
} from "@/features/landing/public-metrics";

export async function SocialProof() {
  const t = await getTranslations("socialProof");
  const live = await getLandingPublicMetrics();
  const metrics = buildLandingMetricCards(live, {
    accounts: t("metricLabels.accounts"),
    vehicles: t("metricLabels.vehicles"),
    records: t("metricLabels.records"),
    workshops: t("metricLabels.workshops"),
    locales: t("metricLabels.locales"),
    freeVehicles: t("metricLabels.freeVehicles"),
    plusVehicles: t("metricLabels.plusVehicles"),
    plusAi: t("metricLabels.plusAi"),
  });
  const quotes = t.raw("quotes") as {
    quote: string;
    name: string;
    role: string;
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
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {live.hasActivity ? t("subtitleLive") : t("subtitle")}
          </p>
          <p className="mt-3 text-sm font-medium text-accent/90">
            {t("regions")}
          </p>
        </Reveal>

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

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {quotes.map((q, i) => (
            <Reveal
              key={`${q.name}-${i}`}
              as="article"
              delay={i * 80}
              className="hover-glow landing-card rounded-2xl p-6"
            >
              <blockquote>
                <p className="text-base leading-relaxed text-foreground">
                  “{q.quote}”
                </p>
                <footer className="mt-5 flex items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 font-[family-name:var(--font-display)] text-sm font-semibold text-accent"
                    aria-hidden
                  >
                    {q.name.slice(0, 1)}
                  </span>
                  <span className="text-sm text-muted">
                    <span className="block font-medium text-foreground">
                      {q.name}
                    </span>
                    {q.role}
                  </span>
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>

        <Reveal delay={120}>
          <p className="mt-8 text-sm text-muted">
            {live.hasActivity ? t("honestyNoteLive") : t("honestyNote")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
