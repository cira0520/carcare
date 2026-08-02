import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { ProductPreview } from "./ProductPreview";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-steel text-hero-ink">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 mesh-bg-dark" />
        <div className="absolute inset-0 grid-overlay opacity-[0.06]" />
        <div className="absolute -right-24 top-1/4 h-[28rem] w-[28rem] rounded-full bg-accent/20 blur-[100px]" />
        <div className="absolute -left-16 bottom-0 h-72 w-72 rounded-full bg-white/5 blur-[80px]" />
      </div>

      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-12 px-5 pb-16 pt-28 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:px-8 md:pb-24 md:pt-32">
        <div className="max-w-xl">
          <div className="animate-rise">
            <BrandLogo variant="hero" />
          </div>

          <div className="animate-rule mt-6 h-px w-28 bg-accent" aria-hidden />

          <h1 className="animate-rise-delay-1 mt-7 font-[family-name:var(--font-display)] text-4xl leading-[1.05] font-semibold tracking-tight text-hero-ink sm:text-5xl md:text-[3.15rem]">
            {t("headline")}
          </h1>

          <p className="animate-rise-delay-2 mt-5 max-w-md text-base leading-relaxed text-hero-ink/78 sm:text-lg">
            {t("subhead")}
          </p>

          <div className="animate-rise-delay-3 mt-10 flex flex-wrap items-center gap-3">
            <Link href="/register" className="btn-primary">
              {t("primaryCta")}
            </Link>
            <a href="#how-it-works" className="btn-ghost text-hero-ink">
              {t("secondaryCta")}
            </a>
          </div>
        </div>

        <div className="animate-rise-delay-2 flex justify-center md:justify-end">
          <div className="animate-hero-media w-full max-w-lg">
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
