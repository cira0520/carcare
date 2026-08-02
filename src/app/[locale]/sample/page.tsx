import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { SiteFooter } from "@/components/landing/SiteFooter";
import { Car, Sparkles } from "lucide-react";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "sampleReport" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export default async function SampleReportPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sampleReport");
  const timeline = t.raw("timeline") as {
    year: string;
    event: string;
    detail?: string;
  }[];
  const aiItems = t.raw("ai.items") as string[];

  return (
    <div className="landing-v2 min-h-screen">
      <header className="glass-nav">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3.5 md:px-8">
          <BrandLogo variant="header" tone="onDark" />
          <p className="text-[10px] font-semibold tracking-[0.16em] text-accent uppercase">
            {t("badge")}
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 md:px-8 md:py-14">
        <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
          {t("eyebrow")}
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-white md:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/60">
          {t("subtitle")}
        </p>

        <section className="mt-10 overflow-hidden rounded-2xl border border-white/12 bg-[#0a1017]/95 shadow-[0_36px_80px_-30px_rgba(0,0,0,0.75)]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 px-5 py-5 md:px-7">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <Car className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-white">
                  {t("vehicle.name")}
                </h2>
                <p className="mt-1 text-sm text-white/55">{t("vehicle.meta")}</p>
                <p className="mt-2 font-mono text-sm text-white/70">
                  {t("vehicle.vin")}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent">
              {t("vehicle.status")}
            </span>
          </div>

          <div className="px-5 py-6 md:px-7">
            <h3 className="text-sm font-semibold tracking-[0.14em] text-white/80 uppercase">
              {t("timelineTitle")}
            </h3>
            <ol className="relative mt-6 space-y-0 border-l border-accent/35 pl-6">
              {timeline.map((row, i) => (
                <li key={`${row.year}-${row.event}`} className="relative pb-8 last:pb-0">
                  <span
                    className={`absolute -left-[1.55rem] top-1 h-3 w-3 rounded-full border-2 ${
                      i === timeline.length - 1
                        ? "border-accent bg-accent"
                        : "border-accent/70 bg-[#0a1017]"
                    }`}
                    aria-hidden
                  />
                  <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                    {row.year}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                    {row.event}
                  </p>
                  {row.detail ? (
                    <p className="mt-1 text-sm text-white/50">{row.detail}</p>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-white/12 bg-gradient-to-br from-accent/20 to-white/[0.03] p-5 md:p-7">
          <div className="flex items-center gap-2 text-accent">
            <Sparkles className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            <p className="text-xs font-semibold tracking-[0.16em] uppercase">
              {t("ai.badge")}
            </p>
          </div>
          <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
            {t("ai.title")}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/60">
            {t("ai.intro")}
          </p>
          <ul className="mt-4 space-y-2">
            {aiItems.map((item) => (
              <li
                key={item}
                className="rounded-xl border border-white/10 bg-black/20 px-3.5 py-2.5 text-sm text-white/80"
              >
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-white/45">{t("ai.premiumNote")}</p>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link href="/register" className="btn-primary px-6 py-3.5">
            {t("ctaRegister")}
          </Link>
          <Link
            href="/demo"
            className="btn-ghost border-white/20 px-6 py-3.5 text-white hover:border-white/50 hover:bg-white/5"
          >
            {t("ctaDemo")}
          </Link>
          <Link href="/" className="text-sm text-white/55 hover:text-accent">
            ← {t("backHome")}
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
