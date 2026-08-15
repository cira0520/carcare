import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Car, Wrench, Building2, Check } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const ICONS = [Car, Wrench, Building2] as const;

export async function AudienceFit() {
  const t = await getTranslations("audienceFit");
  const cards = t.raw("cards") as Array<{
    title: string;
    points: string[];
    cta: string;
    href: string;
  }>;

  return (
    <section
      id="audience"
      className="relative scroll-mt-20 border-t border-border/80 landing-section"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <ul className="mt-10 grid gap-4 md:grid-cols-3">
          {cards.map((card, index) => {
            const Icon = ICONS[index] ?? Car;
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
                <ul className="mt-4 flex-1 space-y-2.5 text-sm text-muted">
                  {card.points.map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        strokeWidth={2.25}
                        aria-hidden
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={card.href}
                  className="btn-primary mt-6 inline-flex min-h-11 w-full items-center justify-center !py-2.5"
                >
                  {card.cta}
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
