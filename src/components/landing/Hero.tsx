import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { ProductPreview } from "./ProductPreview";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-steel text-hero-ink">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-[linear-gradient(145deg,#080c12_0%,#0f1a24_48%,#0a1218_100%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,122,98,0.28),transparent_55%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(255,255,255,0.04),transparent_50%)]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      <div className="mx-auto grid min-h-[100svh] max-w-6xl items-center gap-12 px-5 pb-16 pt-28 md:grid-cols-[1.05fr_0.95fr] md:gap-10 md:px-8 md:pb-24 md:pt-32">
        <div className="max-w-xl">
          <div className="animate-rise">
            <BrandLogo variant="hero" />
          </div>

          <div className="animate-rule mt-6 h-px w-24 bg-accent" aria-hidden />

          <h1 className="animate-rise-delay-1 mt-6 font-[family-name:var(--font-display)] text-3xl leading-[1.1] font-medium tracking-tight text-hero-ink sm:text-4xl md:text-[2.75rem]">
            {t("headline")}
          </h1>

          <p className="animate-rise-delay-2 mt-5 max-w-md text-base leading-relaxed text-hero-ink/80 sm:text-lg">
            {t("subhead")}
          </p>

          <div className="animate-rise-delay-3 mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-strong"
            >
              {t("primaryCta")}
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center rounded border border-hero-ink/35 bg-transparent px-5 py-3 text-sm font-semibold text-hero-ink transition-colors hover:border-hero-ink hover:bg-hero-ink/10"
            >
              {t("secondaryCta")}
            </a>
          </div>
        </div>

        <div className="animate-rise-delay-2 flex justify-center md:justify-end">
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
    </section>
  );
}
