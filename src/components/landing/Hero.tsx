import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { HeroDashboard } from "./HeroDashboard";
import { HeroParallax } from "./HeroParallax";
import { ShieldCheck, Database, Sparkles, Lock, Server, Scale } from "lucide-react";

export async function Hero() {
  const t = await getTranslations("hero");
  const benefits = t.raw("benefits") as string[];

  return (
    <section className="landing-section relative isolate overflow-hidden bg-background text-foreground">
      <div className="landing-hero-fx pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#05070c_0%,#0a1220_45%,#070a10_100%)]" />
        <div className="absolute inset-0 landing-radial" />
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-accent/25 blur-[100px]" />
        <div className="absolute right-[-10%] top-[20%] h-[28rem] w-[28rem] rounded-full bg-blue-500/25 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[30%] h-80 w-80 rounded-full bg-indigo-400/15 blur-[110px]" />
        <div className="absolute inset-0 landing-noise opacity-[0.035]" />
      </div>

      {/* Mobile: natural height + breathing room. Desktop: full-viewport composition. */}
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-24 sm:gap-12 sm:px-6 sm:pb-16 sm:pt-28 lg:min-h-[100svh] lg:grid-cols-[0.9fr_1.1fr] lg:content-center lg:items-center lg:gap-8 lg:px-8 lg:pb-14 lg:pt-32">
        <div className="relative z-10 max-w-xl">
          <div className="animate-rise mb-4 sm:mb-5">
            <BrandLogo variant="hero" />
          </div>

          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent dark:text-sky-200">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            {t("badge")}
          </p>

          <h1 className="animate-rise-delay-1 mt-5 font-[family-name:var(--font-display)] text-[2rem] leading-[1.18] font-semibold tracking-[-0.02em] text-foreground dark:text-white sm:text-5xl sm:leading-[1.08] sm:tracking-[-0.03em] md:text-[3.2rem] md:leading-[1.05]">
            {t("headlineBefore")}{" "}
            <span className="text-gradient">{t("headlineHighlight")}</span>
          </h1>

          {/* Tagline: sm+ only — phones keep H1 + one supporting paragraph */}
          <p className="animate-rise-delay-2 mt-5 hidden max-w-md text-xl font-semibold text-foreground dark:text-white/90 sm:block">
            {t("tagline")}
          </p>

          <p className="animate-rise-delay-2 mt-4 max-w-md text-[0.95rem] leading-[1.65] text-muted dark:text-white/65 sm:mt-3 sm:text-lg sm:leading-relaxed">
            {t("subhead")}
          </p>

          {/* Chips wrap cleanly; long “•” line felt cramped on narrow screens */}
          <ul className="animate-rise-delay-2 mt-5 flex max-w-md flex-wrap gap-2">
            {benefits.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-accent/20 bg-accent/10 px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-accent dark:border-sky-400/20 dark:bg-sky-400/10 dark:text-sky-200/90 sm:text-xs"
              >
                {item}
              </li>
            ))}
          </ul>

          <div className="animate-rise-delay-3 mt-8 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/register?intent=driver"
              className="btn-primary w-full px-7 py-3.5 sm:w-auto"
            >
              {t("primaryCta")}
              <span className="btn-arrow" aria-hidden>
                →
              </span>
            </Link>
            <Link
              href="/sample"
              className="btn-ghost w-full border-border px-6 py-3.5 text-foreground hover:border-accent/40 hover:bg-accent/5 sm:w-auto dark:border-white/20 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/5"
            >
              {t("secondaryCta")}
            </Link>
            <Link
              href="/demo"
              className="py-1 text-center text-sm font-semibold text-muted underline-offset-4 transition hover:text-foreground hover:underline sm:text-left"
            >
              {t("demoCta")}
            </Link>
          </div>

          <ul className="animate-rise-delay-3 mt-8 hidden flex-wrap gap-x-5 gap-y-2 text-sm text-muted sm:flex dark:text-white/55">
            <li className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent" strokeWidth={1.75} />
              {t("trust.passport")}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Database className="h-4 w-4 text-accent" strokeWidth={1.75} />
              {t("trust.records")}
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.75} />
              {t("trust.ai")}
            </li>
          </ul>

          <ul className="animate-rise-delay-3 mt-5 hidden flex-wrap gap-2 md:flex">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/70">
              <Lock className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
              {t("trust.encryption")}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/70">
              <Server className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
              {t("trust.euHosting")}
            </li>
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-white/70">
              <Scale className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
              {t("trust.gdpr")}
            </li>
          </ul>
        </div>

        <div className="relative animate-rise-delay-2 min-h-[20rem] sm:min-h-[26rem] lg:min-h-[32rem]">
          <HeroParallax className="pointer-events-none absolute inset-y-0 right-[-6%] z-0 w-[100%] opacity-40 sm:right-[-8%] sm:w-[88%] sm:opacity-100 lg:w-[85%]">
            <div className="hero-car animate-hero-media absolute inset-0">
              <Image
                src="/images/hero-car-navy.png"
                alt=""
                fill
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 640px"
                className="object-contain object-right drop-shadow-[0_40px_90px_rgba(37,99,235,0.55)]"
              />
              <div className="hero-shine pointer-events-none absolute inset-0" aria-hidden />
            </div>
          </HeroParallax>
          <div className="relative z-10 mx-auto w-full max-w-xl lg:ml-0 lg:mr-auto lg:max-w-none lg:translate-y-2">
            <HeroDashboard
              labels={{
                brand: t("brand"),
                overview: t("dash.overview"),
                vehicles: t("dash.vehicles"),
                expenses: t("dash.expenses"),
                reminders: t("dash.reminders"),
                assistant: t("dash.assistant"),
                billing: t("dash.billing"),
                profile: t("dash.profile"),
                greeting: t("dash.greeting"),
                subtitle: t("dash.subtitle"),
                metricVehicles: t("dash.metricVehicles"),
                metricKm: t("dash.metricKm"),
                metricCosts: t("dash.metricCosts"),
                metricDue: t("dash.metricDue"),
                fleet: t("dash.fleet"),
                carName: t("dash.carName"),
                carMeta: t("dash.carMeta"),
                status: t("dash.status"),
                lastService: t("dash.lastService"),
                lastServiceValue: t("dash.lastServiceValue"),
                aiTitle: t("dash.aiTitle"),
                aiHint: t("dash.aiHint"),
                costsTrend: t("dash.costsTrend"),
                sampleBadge: t("dash.sampleBadge"),
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
