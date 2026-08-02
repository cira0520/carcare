import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ClipboardList, Users, TrendingUp } from "lucide-react";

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
      className="scroll-mt-20 border-t border-border/70 bg-steel text-hero-ink"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1.1fr_1fr] md:px-8 md:py-28 md:gap-16">
        <div>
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
            <Link
              href="/workshop/onboarding"
              className="inline-flex items-center justify-center rounded bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              {t("primaryCta")}
            </Link>
            <a
              href="#pricing"
              className="inline-flex items-center justify-center rounded border border-hero-ink/35 px-5 py-3 text-sm font-semibold text-hero-ink transition-colors hover:border-hero-ink hover:bg-hero-ink/10"
            >
              {t("secondaryCta")}
            </a>
          </div>
        </div>

        <ul className="flex flex-col justify-center gap-6 border-t border-hero-ink/15 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-12">
          {POINTS.map(({ key, Icon }) => (
            <li key={key} className="flex gap-4">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-hero-ink/20 bg-hero-ink/5 text-accent">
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
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
