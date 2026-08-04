import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Reveal } from "@/components/ui/Reveal";
import {
  ShieldAlert,
  Gauge,
  Siren,
  LineChart,
  Check,
} from "lucide-react";

const CHECKS = [
  { key: "accident", Icon: ShieldAlert },
  { key: "odometer", Icon: Gauge },
  { key: "theft", Icon: Siren },
  { key: "market", Icon: LineChart },
] as const;

export async function SmartInsights() {
  const t = await getTranslations("smartInsights");
  const systems = t.raw("phone.systems") as string[];

  return (
    <section
      id="smart-insights"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(59,130,246,0.16),transparent_65%)]"
        aria-hidden
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1fr_auto_1fr] md:gap-8 md:px-8 md:py-28">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted dark:text-white/60 md:text-lg">
            {t("subtitle")}
          </p>
          <p className="mt-5 inline-flex rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs font-semibold tracking-wide text-sky-200 uppercase">
            {t("premiumBadge")}
          </p>
          <Link href="/register" className="btn-primary mt-6">
            {t("cta")}
          </Link>
        </Reveal>

        <Reveal delay={80} className="flex justify-center">
          <div className="relative w-[220px] rounded-[2rem] border border-white/15 bg-[#0b1220] p-2 shadow-[0_40px_80px_-20px_rgba(37,99,235,0.45)]">
            <div className="overflow-hidden rounded-[1.6rem] border border-white/10 bg-[#101826]">
              <div className="px-4 pb-5 pt-6">
                <p className="text-center text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
                  {t("phone.eyebrow")}
                </p>
                <p className="mt-2 text-center font-[family-name:var(--font-display)] text-lg font-semibold">
                  {t("phone.title")}
                </p>
                <div className="mx-auto mt-5 flex h-24 w-24 items-center justify-center rounded-full border-2 border-accent/50 bg-accent/10">
                  <div className="h-16 w-16 rounded-full border border-dashed border-accent/60" />
                </div>
                <p className="mt-4 text-center text-xs text-muted dark:text-white/55">
                  {t("phone.status")}
                </p>
                <ul className="mt-5 space-y-2">
                  {systems.map((s) => (
                    <li
                      key={s}
                      className="flex items-center justify-between rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2 text-xs"
                    >
                      <span className="text-white/70">{s}</span>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </Reveal>

        <ul className="space-y-3">
          {CHECKS.map(({ key, Icon }, i) => (
            <Reveal
              key={key}
              as="li"
              delay={100 + i * 70}
              className="flex gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-base font-semibold">
                  {t(`checks.${key}.title`)}
                </h3>
                <p className="mt-1 text-sm text-muted dark:text-white/55">
                  {t(`checks.${key}.description`)}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
