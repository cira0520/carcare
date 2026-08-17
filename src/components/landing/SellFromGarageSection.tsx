import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRight, Camera, MapPin, Tag, Type } from "lucide-react";

const FIELD_ICONS = [Tag, Camera, Type, MapPin] as const;

export async function SellFromGarageSection() {
  const [t, sessionUser] = await Promise.all([
    getTranslations("landingSellFromGarage"),
    getSessionUser(),
  ]);
  const fields = t.raw("fields") as string[];
  const journey = t.raw("journey") as Array<{ step: string; action: string }>;

  return (
    <section
      id="sell-from-garage"
      className="landing-section-primary scroll-mt-20 border-t border-accent/15 bg-accent/[0.03]"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-[2.35rem]">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {journey.map((item, index) => (
            <Reveal key={item.step} delay={index * 40} as="li">
              <div className="h-full rounded-xl border border-border/80 bg-surface/60 p-4">
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                  {item.step}
                </p>
                <p className="mt-2 text-sm font-semibold leading-snug">{item.action}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 md:grid-cols-2 md:items-start">
          <Reveal delay={60}>
            <Link
              href={
                sessionUser
                  ? "/app/marketplace/new"
                  : "/login?next=/app/marketplace/new"
              }
              className="btn-primary inline-flex"
            >
              {sessionUser ? t("cta") : t("loginCta")}
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Link>
          </Reveal>

          <Reveal delay={80}>
            <div className="rounded-2xl border border-border/80 bg-surface/60 p-6">
              <p className="text-sm font-semibold text-muted">{t("youAdd")}</p>
              <ul className="mt-4 space-y-3">
                {fields.map((field, index) => {
                  const Icon = FIELD_ICONS[index] ?? Tag;
                  return (
                    <li
                      key={field}
                      className="flex items-center gap-3 rounded-xl border border-border/70 px-4 py-3 text-sm font-medium"
                    >
                      <Icon className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden />
                      {field}
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                {t("autoFillNote")}
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
