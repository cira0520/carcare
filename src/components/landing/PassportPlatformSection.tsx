import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { QrCode, ShieldCheck } from "lucide-react";

export async function PassportPlatformSection() {
  const t = await getTranslations("landingPassport");
  const highlights = t.raw("highlights") as string[];
  const benefits = t.raw("benefits") as string[];

  return (
    <section
      id="passport"
      className="landing-section-primary scroll-mt-20 border-t border-border/80"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:gap-12 md:px-8 md:py-28">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-[2.35rem]">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
          <ul className="mt-6 space-y-2">
            {benefits.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm text-foreground/85"
              >
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  strokeWidth={2}
                  aria-hidden
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <ul className="mt-5 space-y-2 border-t border-border/60 pt-5">
            {highlights.map((item) => (
              <li key={item} className="text-xs leading-relaxed text-muted">
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/register?intent=driver" className="btn-primary">
              {t("cta")}
            </Link>
            <Link href="/sample" className="btn-ghost">
              {t("secondaryCta")}
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center py-2.5 text-sm font-semibold text-muted underline-offset-4 transition hover:text-foreground hover:underline"
            >
              {t("demoCta")}
            </Link>
          </div>
        </Reveal>

        <Reveal delay={80}>
          <div className="dash-card rounded-2xl p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                <QrCode className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-wide text-white/50 uppercase">
                  BMW 520d · {t("preview.sampleLabel")}
                </p>
                <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                  {t("preview.title")}
                </p>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-white/50">{t("preview.mileage")}</p>
                <p className="mt-1 font-semibold text-white">
                  {t("preview.mileageValue")}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <p className="text-white/50">{t("preview.services")}</p>
                <p className="mt-1 font-semibold text-white">
                  {t("preview.servicesValue")}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-white/45">
              {t("preview.footer")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
