import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { DrawChart } from "@/components/ui/DrawChart";
import { BookOpen, QrCode, Wallet } from "lucide-react";

export async function LandingDeepDive() {
  const t = await getTranslations("landingDeepDive");
  const timeline = t.raw("timeline") as {
    date: string;
    work: string;
    shop: string;
    km: string;
  }[];

  return (
    <section
      id="product-deep"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div
        className="pointer-events-none absolute inset-0 landing-radial opacity-80"
        aria-hidden
      />
      <div
        className="landing-hero-fx pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#070a10] to-transparent"
        aria-hidden
      />

      <div className="relative mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/60 md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0a1017]/95 shadow-[0_36px_80px_-30px_rgba(0,0,0,0.75)]">
            <div className="relative h-44 overflow-hidden border-b border-white/8 sm:h-52">
              <Image
                src="/images/hero-car-navy.png"
                alt=""
                fill
                sizes="(max-width: 1024px) 100vw, 640px"
                className="object-cover object-center opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a1017] via-[#0a1017]/40 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-sky-300 uppercase">
                    {t("garage.badge")}
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold">
                    {t("garage.car")}
                  </p>
                </div>
                <p className="rounded-md border border-white/12 bg-black/35 px-2 py-1 text-[11px] text-white/65 backdrop-blur-sm">
                  {t("garage.meta")}
                </p>
              </div>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                <BookOpen className="h-4 w-4 text-accent" strokeWidth={1.75} />
                {t("timelineTitle")}
              </div>
              <ul className="divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.03]">
                {timeline.map((row) => (
                  <li
                    key={`${row.date}-${row.work}`}
                    className="grid grid-cols-[4.5rem_1fr_auto] gap-3 px-3.5 py-3 text-sm"
                  >
                    <span className="text-white/45">{row.date}</span>
                    <span>
                      <span className="block font-medium text-white/90">
                        {row.work}
                      </span>
                      <span className="text-xs text-white/45">{row.shop}</span>
                    </span>
                    <span className="text-xs tabular-nums text-white/50">
                      {row.km}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <Reveal delay={80} className="rounded-2xl border border-white/12 bg-[#0a1017]/95 p-5 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)]">
              <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                <Wallet className="h-4 w-4 text-accent" strokeWidth={1.75} />
                {t("costsTitle")}
              </div>
              <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight">
                {t("costsValue")}
              </p>
              <p className="mt-1 text-sm text-white/50">{t("costsHint")}</p>
              <div className="mt-5 h-28">
                <DrawChart className="h-full w-full" />
              </div>
            </Reveal>

            <Reveal delay={140} className="rounded-2xl border border-white/12 bg-[#0a1017]/95 p-5 shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)]">
              <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                <QrCode className="h-4 w-4 text-accent" strokeWidth={1.75} />
                {t("passportTitle")}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                {t("passportBody")}
              </p>
              <div className="mt-5 flex items-center gap-4">
                <div className="grid h-20 w-20 grid-cols-4 gap-0.5 rounded-lg border border-white/15 bg-white p-1.5">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span
                      key={i}
                      className={`rounded-[1px] ${
                        [0, 1, 2, 4, 5, 7, 8, 10, 11, 13, 14, 15].includes(i)
                          ? "bg-[#0a1017]"
                          : "bg-transparent"
                      }`}
                    />
                  ))}
                </div>
                <div>
                  <p className="text-sm font-medium text-white/85">
                    {t("passportShare")}
                  </p>
                  <p className="mt-1 text-xs text-white/45">
                    {t("passportSafe")}
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delay={120} className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <Link href="/sample" className="btn-primary px-6 py-3.5">
            {t("ctaSample")}
          </Link>
          <Link
            href="/demo"
            className="btn-ghost border-border px-6 py-3.5 text-foreground hover:border-accent/40 hover:bg-accent/5 dark:border-white/20 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/5"
          >
            {t("ctaDemo")}
          </Link>
          <Link
            href="/register"
            className="btn-ghost border-border px-6 py-3.5 text-foreground hover:border-accent/40 hover:bg-accent/5 dark:border-white/20 dark:text-white dark:hover:border-white/50 dark:hover:bg-white/5"
          >
            {t("ctaRegister")}
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
