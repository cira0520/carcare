import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { Check, X } from "lucide-react";

export async function TrustScoreSection() {
  const t = await getTranslations("landingTrustScore");
  const factors = t.raw("factors") as string[];
  const notItems = t.raw("notItems") as string[];

  return (
    <section
      id="trust-score"
      className="landing-section-secondary scroll-mt-20 border-t border-border/80 section-band"
    >
      <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-14 md:grid-cols-[1fr_1.1fr] md:gap-12 md:px-8 md:py-20">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            {t("subtitle")}
          </p>
          <p className="mt-3 text-sm font-medium text-foreground/85">{t("helpText")}</p>

          <div className="mt-8 rounded-2xl border border-border/80 bg-surface/60 p-6">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("exampleNote")}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-bold tracking-tight text-accent">
              {t("exampleScore")}
              <span className="text-2xl font-semibold text-muted"> / 100</span>
            </p>
            <p className="mt-2 text-lg font-medium">{t("exampleLabel")}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {t("disclaimer")}
            </p>
          </div>

          <div className="mt-6 rounded-xl border border-dashed border-border/80 bg-background/40 p-4">
            <p className="text-sm font-semibold">{t("notTitle")}</p>
            <ul className="mt-2 space-y-1.5">
              {notItems.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm text-muted">
                  <X className="h-3.5 w-3.5 shrink-0 text-amber-500/80" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <p className="text-sm font-semibold text-foreground">{t("factorsTitle")}</p>
          <ul className="mt-4 space-y-3">
            {factors.map((factor) => (
              <li
                key={factor}
                className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/50 px-4 py-3 text-sm"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  strokeWidth={2.25}
                  aria-hidden
                />
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
