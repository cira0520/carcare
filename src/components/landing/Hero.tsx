import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=2400&q=80";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-steel text-hero-ink">
      <div className="absolute inset-0 -z-10">
        <Image
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="animate-hero-media object-cover object-[center_35%]"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(105deg,rgba(8,12,18,0.88)_18%,rgba(8,12,18,0.55)_52%,rgba(8,12,18,0.28)_100%)]"
          aria-hidden
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(15,122,98,0.22),transparent_55%)]"
          aria-hidden
        />
      </div>

      <div className="mx-auto flex min-h-[100svh] max-w-6xl flex-col justify-end px-5 pb-16 pt-28 md:justify-center md:px-8 md:pb-24 md:pt-32">
        <div className="max-w-2xl">
          <div className="animate-rise">
            <BrandLogo variant="hero" />
          </div>

          <div className="animate-rule mt-6 h-px w-24 bg-accent" aria-hidden />

          <h1 className="animate-rise-delay-1 mt-6 max-w-xl font-[family-name:var(--font-display)] text-3xl leading-[1.1] font-medium tracking-tight text-hero-ink sm:text-4xl md:text-5xl">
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
              href="#features"
              className="inline-flex items-center justify-center rounded border border-hero-ink/35 bg-transparent px-5 py-3 text-sm font-semibold text-hero-ink transition-colors hover:border-hero-ink hover:bg-hero-ink/10"
            >
              {t("secondaryCta")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
