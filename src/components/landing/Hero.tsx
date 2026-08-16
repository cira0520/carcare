import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { HeroDashboard } from "./HeroDashboard";
import { HeroParallax } from "./HeroParallax";
import { ShieldCheck, Database, Sparkles, Lock, Server, Scale } from "lucide-react";

export async function Hero() {
  const t = await getTranslations("hero");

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

      <div className="mx-auto grid min-h-[100svh] max-w-6xl content-center gap-10 px-5 pb-10 pt-28 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-6 lg:px-8 lg:pb-14 lg:pt-32">
        <div className="relative z-10 max-w-xl">
          <div className="animate-rise mb-5">
            <BrandLogo variant="hero" />
          </div>

          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-accent dark:text-sky-200">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            {t("badge")}
          </p>

          <h1 className="animate-rise-delay-1 mt-5 font-[family-name:var(--font-display)] text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-foreground dark:text-white sm:text-5xl md:text-[3.2rem]">
            {t("headlineBefore")}{" "}
            <span className="text-gradient">{t("headlineHighlight")}</span>
          </h1>

          <p className="animate-rise-delay-2 mt-4 max-w-md text-lg font-semibold text-foreground dark:text-white/90 sm:text-xl">
            {t("tagline")}
          </p>

          <p className="animate-rise-delay-2 mt-3 max-w-md text-base leading-relaxed text-muted dark:text-white/65 sm:text-lg">
            {t("subhead")}
          </p>

          <p className="animate-rise-delay-2 mt-4 max-w-md text-sm font-medium text-accent/90 dark:text-sky-200/90">
            {t("socialProof")}
          </p>
          <p className="animate-rise-delay-2 mt-2 max-w-md text-center text-xs tracking-wide text-muted dark:text-white/45 sm:text-left">
            {t("benefitsLine")}
          </p>
          <p className="animate-rise-delay-2 mt-3 max-w-md text-xs leading-relaxed text-muted dark:text-white/40">
            {t("benefitNote")}{" "}
            <a
              href="#resale-estimate"
              className="font-semibold text-accent underline-offset-2 hover:underline"
            >
              {t("benefitNoteCta")}
            </a>
          </p>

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
              href="/demo"
              className="btn-ghost w-full border-border px-6 py-3.5 text-foreground hover:border-accent/40 hover:bg-accent/5 sm:w-auto dark:border-white/20 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/5"
            >
              {t("demoCta")}
            </Link>
            <Link
              href="/sample"
              className="text-center text-sm font-semibold text-muted underline-offset-4 transition hover:text-foreground hover:underline sm:text-left"
            >
              {t("secondaryCta")}
            </Link>
          </div>

          <ul className="animate-rise-delay-3 mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted dark:text-white/55">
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

          <ul className="animate-rise-delay-3 mt-5 hidden flex-wrap gap-2 sm:flex">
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

        <div className="relative animate-rise-delay-2 min-h-[22rem] sm:min-h-[26rem] lg:min-h-[32rem]">
          <HeroParallax className="pointer-events-none absolute inset-y-0 right-[-4%] z-0 w-[92%] sm:right-[-8%] sm:w-[88%] lg:w-[85%]">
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
