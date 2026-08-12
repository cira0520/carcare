import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ClipboardList, Users, TrendingUp, CalendarDays } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { formatEur, resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import { DEFAULT_PLAN_PRICES } from "@/features/billing/public-prices-types";

const POINTS = [
  { key: "crm", Icon: ClipboardList },
  { key: "customers", Icon: Users },
  { key: "growth", Icon: TrendingUp },
] as const;

function WorkshopDeskMock({
  labels,
}: {
  labels: {
    window: string;
    today: string;
    order: string;
    customer: string;
    plate: string;
    status: string;
    next: string;
  };
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0a1017]/95 shadow-[0_36px_80px_-30px_rgba(0,0,0,0.75)] backdrop-blur-sm">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
        <span className="ml-2 text-[11px] tracking-[0.14em] text-white/40 uppercase">
          {labels.window}
        </span>
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2 text-accent">
          <CalendarDays className="h-4 w-4" strokeWidth={1.75} />
          <p className="text-xs font-semibold tracking-[0.14em] uppercase">
            {labels.today}
          </p>
        </div>
        <div className="rounded-xl border border-accent/30 bg-accent/10 p-3.5">
          <p className="text-[11px] text-white/50">{labels.order}</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            {labels.customer}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded border border-white/15 bg-white/5 px-2 py-1 text-white/75">
              {labels.plate}
            </span>
            <span className="rounded bg-[#60a5fa]/15 px-2 py-1 font-semibold tracking-wide text-[#60a5fa] uppercase">
              {labels.status}
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <p className="text-[11px] text-white/45">{labels.next}</p>
          <div className="mt-2 space-y-2">
            <div className="h-2 w-[80%] rounded bg-white/10" />
            <div className="h-2 w-[60%] rounded bg-white/10" />
          </div>
        </div>
      </div>
    </div>
  );
}

export async function ForWorkshops() {
  const [t, catalog] = await Promise.all([
    getTranslations("forWorkshops"),
    resolvePublicPriceCatalog(),
  ]);
  const businessFrom = formatEur(
    catalog.b2b.starter.monthlyEur ?? DEFAULT_PLAN_PRICES.business,
  );
  return (
    <section
      id="for-workshops"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div className="pointer-events-none absolute inset-0 mesh-bg-dark landing-mesh opacity-90" aria-hidden />
      <div className="pointer-events-none absolute inset-0 grid-overlay opacity-[0.04]" aria-hidden />

      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[1.05fr_0.95fr] md:items-center md:gap-14 md:px-8 md:py-28">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-hero-ink/75 md:text-lg">
            {t("subtitle")}
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-hero-ink/60">
            {t("b2bNote", { price: businessFrom })}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/register?intent=workshop" className="btn-primary">
              {t("primaryCta")}
            </Link>
            <Link
              href="/contact"
              className="btn-ghost border-hero-ink/30 text-hero-ink hover:border-hero-ink/70"
            >
              {t("secondaryCta")}
            </Link>
          </div>

          <ul className="mt-10 space-y-5">
            {POINTS.map(({ key, Icon }) => (
              <li key={key} className="flex gap-4">
                <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-hero-ink/20 bg-hero-ink/5 text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                    {t(`points.${key}.title`)}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-hero-ink/70">
                    {t(`points.${key}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={100}>
          <WorkshopDeskMock
            labels={{
              window: t("desk.window"),
              today: t("desk.today"),
              order: t("desk.order"),
              customer: t("desk.customer"),
              plate: t("desk.plate"),
              status: t("desk.status"),
              next: t("desk.next"),
            }}
          />
        </Reveal>
      </div>
    </section>
  );
}
