import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { ProductPreview } from "./ProductPreview";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-[#06090e] text-hero-ink">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 mesh-bg-dark" />
        <div className="absolute inset-0 grid-overlay opacity-[0.085]" />
        <div className="absolute inset-0 hero-vignette" />
        <div className="absolute -right-28 top-[12%] h-[34rem] w-[34rem] rounded-full bg-accent/30 blur-[120px]" />
        <div className="absolute left-[-10%] bottom-[-10%] h-80 w-80 rounded-full bg-white/[0.04] blur-[90px]" />
      </div>

      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-14 px-5 pb-20 pt-32 md:grid-cols-[1.05fr_0.95fr] md:gap-12 md:px-8 md:pb-28 md:pt-36">
        <div className="max-w-xl">
          <div className="animate-rise">
            <BrandLogo variant="hero" />
          </div>

          <div
            className="animate-rule mt-8 h-px w-32 bg-gradient-to-r from-accent via-accent/80 to-transparent"
            aria-hidden
          />

          <h1 className="animate-rise-delay-1 mt-8 font-[family-name:var(--font-display)] text-[2.35rem] leading-[1.05] font-semibold tracking-[-0.03em] text-hero-ink sm:text-5xl md:text-[3.4rem]">
            {t("headline")}
          </h1>

          <p className="animate-rise-delay-2 mt-6 max-w-md text-base leading-relaxed text-hero-ink/72 sm:text-lg md:text-[1.15rem]">
            {t("subhead")}
          </p>

          <div className="animate-rise-delay-3 mt-11 flex flex-wrap items-center gap-3.5">
            <Link
              href="/register"
              className="btn-primary px-6 py-3.5 text-[0.95rem] shadow-[0_16px_36px_-14px_rgba(15,122,98,0.85)]"
            >
              {t("primaryCta")}
            </Link>
            <a
              href="#how-it-works"
              className="btn-ghost border-hero-ink/30 px-6 py-3.5 text-[0.95rem] text-hero-ink hover:border-hero-ink/70 hover:bg-white/5"
            >
              {t("secondaryCta")}
            </a>
          </div>
        </div>

        <div className="animate-rise-delay-2 flex justify-center md:justify-end">
          <div className="animate-hero-media w-full max-w-[28rem]">
            <ProductPreview
              labels={{
                eyebrow: t("preview.eyebrow"),
                vehicle: t("preview.vehicle"),
                meta: t("preview.meta"),
                statusGood: t("preview.statusGood"),
                lastService: t("preview.lastService"),
                lastServiceValue: t("preview.lastServiceValue"),
                costs: t("preview.costs"),
                costsValue: t("preview.costsValue"),
                ai: t("preview.ai"),
                aiHint: t("preview.aiHint"),
                passport: t("preview.passport"),
                passportHint: t("preview.passportHint"),
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
