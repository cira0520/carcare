import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ClipboardList, Users, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const POINTS = [
  { key: "crm", Icon: ClipboardList },
  { key: "customers", Icon: Users },
  { key: "growth", Icon: TrendingUp },
] as const;

export async function ForWorkshops() {
  const t = await getTranslations("forWorkshops");

  return (
    <section
      id="for-workshops"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/70 bg-steel text-hero-ink"
    >
      <div className="pointer-events-none absolute inset-0 mesh-bg-dark opacity-90" aria-hidden />
      <div className="pointer-events-none absolute inset-0 grid-overlay opacity-[0.04]" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1.1fr_1fr] md:gap-16 md:px-8 md:py-28">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-hero-ink/75 md:text-lg">
            {t("subtitle")}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/workshop/onboarding" className="btn-primary">
              {t("primaryCta")}
            </Link>
            <a href="#pricing" className="btn-ghost text-hero-ink">
              {t("secondaryCta")}
            </a>
          </div>
        </Reveal>

        <ul className="flex flex-col justify-center gap-6 border-t border-hero-ink/15 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-12">
          {POINTS.map(({ key, Icon }, index) => (
            <Reveal key={key} as="li" delay={index * 80} className="flex gap-4">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-hero-ink/20 bg-hero-ink/5 text-accent">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                  {t(`points.${key}.title`)}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-hero-ink/70">
                  {t(`points.${key}.description`)}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
