import { getTranslations } from "next-intl/server";
import { CarFront, Wrench, QrCode } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const STEPS = [
  { key: "add", Icon: CarFront },
  { key: "record", Icon: Wrench },
  { key: "share", Icon: QrCode },
] as const;

export async function HowItWorks() {
  const t = await getTranslations("howItWorks");

  return (
    <section
      id="how-it-works"
      className="section-band scroll-mt-20 border-t border-border/70 bg-background text-foreground"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ key, Icon }, index) => (
            <Reveal key={key} as="li" delay={index * 90} className="relative">
              <div className="flex items-center gap-3">
                <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-wider text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/80 bg-surface text-accent shadow-[var(--shadow-soft)]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
              </div>
              <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                {t(`steps.${key}.title`)}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-muted">
                {t(`steps.${key}.description`)}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
