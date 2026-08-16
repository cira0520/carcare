import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { Check, X } from "lucide-react";

/** Trust-focused without/with comparison — no price uplift claims. */
export async function TrustComparison() {
  const t = await getTranslations("trustComparison");
  const without = t.raw("withoutItems") as string[];
  const withItems = t.raw("withItems") as string[];

  return (
    <section
      id="trust-comparison"
      className="relative scroll-mt-20 border-t border-border/80 landing-section"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <Reveal className="mx-auto max-w-2xl text-center">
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

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Reveal delay={60} className="landing-card rounded-2xl p-6 md:p-7">
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
              {t("withoutTitle")}
            </h3>
            <ul className="mt-5 space-y-3">
              {without.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-muted">
                  <X
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/90"
                    strokeWidth={2.25}
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal
            delay={120}
            className="landing-card rounded-2xl border-accent/35 p-6 md:p-7"
          >
            <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-foreground">
              {t("withTitle")}
            </h3>
            <ul className="mt-5 space-y-3">
              {withItems.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm text-muted">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    strokeWidth={2.25}
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={160} className="mt-8 text-center">
          <Link
            href="/register?intent=driver"
            className="btn-primary inline-flex px-7 py-3.5"
          >
            {t("cta")}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
