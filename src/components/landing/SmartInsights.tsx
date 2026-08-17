import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import {
  Wrench,
  CalendarClock,
  Gauge,
  Code2,
  LineChart,
  Sparkles,
  Check,
} from "lucide-react";

const INSIGHT_ICONS = [
  Wrench,
  CalendarClock,
  Gauge,
  Code2,
  LineChart,
] as const;

export async function SmartInsights() {
  const t = await getTranslations("smartInsights");
  const insights = t.raw("insights") as { title: string; description: string }[];
  const exampleQuestions = t.raw("exampleQuestions") as string[];

  return (
    <section
      id="smart-insights"
      className="landing-section-secondary relative scroll-mt-20 overflow-hidden border-t border-border/80"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(59,130,246,0.16),transparent_65%)]"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:px-8 md:py-28">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted dark:text-white/60 md:text-lg">
            {t("subtitle")}
          </p>
          <p className="mt-5 inline-flex rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-semibold tracking-wide text-accent uppercase dark:text-sky-200">
            {t("freeTierBadge")}
          </p>
          <Link href="/register?intent=driver" className="btn-primary mt-6">
            {t("cta")}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>

          <div className="mt-8">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("exampleQuestionsTitle")}
            </p>
            <ul className="mt-3 space-y-2">
              {exampleQuestions.map((q) => (
                <li
                  key={q}
                  className="rounded-lg border border-border/70 bg-surface/50 px-3 py-2.5 text-sm text-foreground/85"
                >
                  “{q}”
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="dash-card overflow-hidden rounded-2xl p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-sky-200 uppercase">
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {t("example.eyebrow")}
                </p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                  {t("example.vehicle")}
                </p>
                <p className="mt-1 text-sm text-white/50">{t("example.meta")}</p>
              </div>
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold tracking-wide text-white/60 uppercase">
                {t("example.sampleBadge")}
              </span>
            </div>

            <p className="mt-5 text-xs font-semibold tracking-wide text-white/55 uppercase">
              {t("example.insightsLabel")}
            </p>
            <ul className="mt-3 space-y-2.5">
              {insights.map((item, i) => {
                const Icon = INSIGHT_ICONS[i] ?? Wrench;
                return (
                  <li
                    key={item.title}
                    className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.035] p-3"
                  >
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-accent/30 bg-accent/10 text-accent">
                      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-semibold text-white">
                        {item.title}
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                          strokeWidth={2.25}
                          aria-hidden
                        />
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/50">
                        {item.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
