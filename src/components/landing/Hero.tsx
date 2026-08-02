import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "./BrandLogo";
import { HeroDashboard } from "./HeroDashboard";
import { ShieldCheck, Database, Sparkles } from "lucide-react";

export async function Hero() {
  const t = await getTranslations("hero");

  return (
    <section className="relative isolate min-h-[100svh] overflow-hidden bg-[#070a10] text-hero-ink">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_40%,rgba(59,130,246,0.28),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_20%_80%,rgba(129,140,248,0.12),transparent_55%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#070a10_0%,#0b1220_50%,#070a10_100%)]" />
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 pt-28 md:grid-cols-[1fr_1.1fr] md:items-center md:gap-8 md:px-8 md:pb-24 md:pt-32">
        <div className="relative z-10 max-w-xl">
          <div className="animate-rise mb-6">
            <BrandLogo variant="hero" />
          </div>

          <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-medium text-sky-200">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
            {t("badge")}
          </p>

          <h1 className="animate-rise-delay-1 mt-5 font-[family-name:var(--font-display)] text-4xl leading-[1.05] font-semibold tracking-[-0.03em] text-white sm:text-5xl md:text-[3.35rem]">
            {t("headlineBefore")}{" "}
            <span className="text-gradient">{t("headlineHighlight")}</span>
          </h1>

          <p className="animate-rise-delay-2 mt-5 max-w-md text-base leading-relaxed text-white/65 sm:text-lg">
            {t("subhead")}
          </p>

          <div className="animate-rise-delay-3 mt-8 flex flex-wrap items-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3.5">
              {t("primaryCta")}
            </Link>
            <a
              href="#product-demo"
              className="btn-ghost border-white/20 px-6 py-3.5 text-white hover:border-white/50 hover:bg-white/5"
            >
              {t("secondaryCta")}
            </a>
          </div>

          <ul className="animate-rise-delay-3 mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/55">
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
        </div>

        <div className="relative animate-rise-delay-2 min-h-[22rem] md:min-h-[28rem]">
          <div className="pointer-events-none absolute -right-8 top-4 h-[85%] w-[95%] md:right-0">
            <Image
              src="/images/hero-car-navy.png"
              alt=""
              fill
              priority
              sizes="(max-width: 768px) 100vw, 560px"
              className="object-contain object-right drop-shadow-[0_40px_80px_rgba(37,99,235,0.35)]"
            />
          </div>
          <div className="relative z-10 mt-6 w-[92%] max-w-md scale-[0.92] sm:mt-10 sm:scale-100 md:absolute md:left-0 md:top-8 md:mt-0 md:w-[88%]">
            <HeroDashboard
              labels={{
                overview: t("dash.overview"),
                timeline: t("dash.timeline"),
                serviceHistory: t("dash.serviceHistory"),
                documents: t("dash.documents"),
                ownership: t("dash.ownership"),
                reports: t("dash.reports"),
                aiInsights: t("dash.aiInsights"),
                marketValue: t("dash.marketValue"),
                settings: t("dash.settings"),
                vehicle: t("dash.vehicle"),
                vin: t("dash.vin"),
                score: t("dash.score"),
                scoreValue: t("dash.scoreValue"),
                records: t("dash.records"),
                recordsValue: t("dash.recordsValue"),
                lastService: t("dash.lastService"),
                lastServiceValue: t("dash.lastServiceValue"),
                recent: t("dash.recent"),
                eventService: t("dash.eventService"),
                eventInspection: t("dash.eventInspection"),
                eventRepair: t("dash.eventRepair"),
                aiTitle: t("dash.aiTitle"),
                aiStatus: t("dash.aiStatus"),
                maintenance: t("dash.maintenance"),
                wear: t("dash.wear"),
                nextService: t("dash.nextService"),
                marketTitle: t("dash.marketTitle"),
                marketPrice: t("dash.marketPrice"),
                user: t("dash.user"),
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
