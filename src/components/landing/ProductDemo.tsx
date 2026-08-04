import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";

function DemoChrome({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5">
      <span className="h-2 w-2 rounded-full bg-white/20" />
      <span className="h-2 w-2 rounded-full bg-white/20" />
      <span className="h-2 w-2 rounded-full bg-white/20" />
      <span className="ml-2 text-[10px] tracking-[0.14em] text-white/40 uppercase">
        {title}
      </span>
    </div>
  );
}

function DashboardMock({
  labels,
}: {
  labels: {
    title: string;
    greeting: string;
    vehicles: string;
    costs: string;
    due: string;
    fleet: string;
    car: string;
    status: string;
  };
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0a1017] shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)]">
      <DemoChrome title={labels.title} />
      <div className="space-y-3 p-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#60a5fa] uppercase">
            {labels.greeting}
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
            {labels.fleet}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[labels.vehicles, labels.costs, labels.due].map((item) => (
            <div
              key={item}
              className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2"
            >
              <p className="text-[10px] text-white/45">{item.split("|")[0]}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-sm font-semibold text-white">
                {item.split("|")[1]}
              </p>
            </div>
          ))}
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-medium text-white">{labels.car}</p>
              <p className="mt-0.5 text-xs text-white/45">2016 · 261,500 km</p>
            </div>
            <span className="rounded-md bg-accent/20 px-2 py-1 text-[10px] font-semibold tracking-wide text-[#60a5fa] uppercase">
              {labels.status}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-[72%] rounded-full bg-accent" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiceBookMock({
  labels,
}: {
  labels: {
    title: string;
    heading: string;
    rows: { date: string; work: string; shop: string; km: string }[];
  };
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#0a1017] shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)]">
      <DemoChrome title={labels.title} />
      <div className="p-4">
        <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
          {labels.heading}
        </p>
        <ul className="mt-4 space-y-2.5">
          {labels.rows.map((row) => (
            <li
              key={row.date + row.work}
              className="grid grid-cols-[4.5rem_1fr_auto] items-start gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2.5"
            >
              <span className="text-[11px] text-white/45">{row.date}</span>
              <span>
                <span className="block text-sm font-medium text-white">
                  {row.work}
                </span>
                <span className="mt-0.5 block text-xs text-white/45">
                  {row.shop}
                </span>
              </span>
              <span className="text-[11px] tabular-nums text-accent">
                {row.km}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export async function ProductDemo() {
  const t = await getTranslations("productDemo");
  const serviceRows = t.raw("serviceBook.rows") as {
    date: string;
    work: string;
    shop: string;
    km: string;
  }[];

  return (
    <section
      id="product-demo"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div className="pointer-events-none absolute inset-0 mesh-bg-dark landing-mesh opacity-95" aria-hidden />
      <div className="pointer-events-none absolute inset-0 grid-overlay opacity-[0.045]" aria-hidden />

      <div className="relative mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-hero-ink/75 md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Reveal delay={60}>
            <p className="mb-3 text-sm font-medium text-hero-ink/70">
              {t("dashboard.caption")}
            </p>
            <DashboardMock
              labels={{
                title: t("dashboard.window"),
                greeting: t("dashboard.greeting"),
                fleet: t("dashboard.fleet"),
                vehicles: t("dashboard.metricVehicles"),
                costs: t("dashboard.metricCosts"),
                due: t("dashboard.metricDue"),
                car: t("dashboard.car"),
                status: t("dashboard.status"),
              }}
            />
          </Reveal>
          <Reveal delay={140}>
            <p className="mb-3 text-sm font-medium text-hero-ink/70">
              {t("serviceBook.caption")}
            </p>
            <ServiceBookMock
              labels={{
                title: t("serviceBook.window"),
                heading: t("serviceBook.heading"),
                rows: serviceRows,
              }}
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
