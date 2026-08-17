import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import {
  CarFront,
  Wrench,
  QrCode,
  Sparkles,
  Store,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

const STEP_KEYS = [
  "own",
  "maintain",
  "build",
  "understand",
  "sell",
  "verify",
  "continue",
] as const;

const STEP_ICONS = {
  own: CarFront,
  maintain: Wrench,
  build: QrCode,
  understand: Sparkles,
  sell: Store,
  verify: ShieldCheck,
  continue: RefreshCw,
} as const;

export async function ProductLifecycleFlow() {
  const t = await getTranslations("landingLifecycle");

  return (
    <section
      id="platform"
      className="landing-section-secondary scroll-mt-20 border-t border-border/80"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <Reveal delay={60} className="mt-10">
          <p className="rounded-2xl border border-accent/25 bg-accent/5 px-4 py-3 text-center text-sm font-medium text-foreground/90 md:text-base">
            {t("message")}
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-5">
          {STEP_KEYS.map((key, index) => {
            const Icon = STEP_ICONS[key];
            return (
              <Reveal key={key} delay={index * 50} as="li">
                <div className="h-full rounded-2xl border border-border/80 bg-surface/60 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="text-xs font-semibold tracking-wider text-muted uppercase">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold">
                    {t(`steps.${key}.label`)}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {t(`steps.${key}.desc`)}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
