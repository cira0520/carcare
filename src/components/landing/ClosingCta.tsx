import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";

export async function ClosingCta() {
  const t = await getTranslations("closingCta");

  return (
    <section
      id="get-started"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(59,130,246,0.22),transparent_65%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-3xl px-5 py-16 text-center md:px-8 md:py-24">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
          <p className="mt-3 text-sm font-medium text-accent/90">{t("freeNote")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/register?intent=driver"
              className="btn-primary w-full px-8 py-3.5 sm:w-auto"
            >
              {t("primaryCta")}
              <span className="btn-arrow" aria-hidden>
                →
              </span>
            </Link>
            <Link
              href="/marketplace"
              className="btn-ghost w-full border-border px-8 py-3.5 text-foreground hover:border-accent/40 hover:bg-accent/5 sm:w-auto dark:border-white/20 dark:text-white"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
