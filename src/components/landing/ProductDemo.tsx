import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { ProductDemoInteractive } from "@/components/landing/ProductDemoInteractive";
import { Link } from "@/i18n/navigation";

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
      <div
        className="pointer-events-none absolute inset-0 mesh-bg-dark landing-mesh opacity-95"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 grid-overlay opacity-[0.045]"
        aria-hidden
      />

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

        <Reveal delay={80}>
          <ProductDemoInteractive
            sampleLabel={t("sampleLabel")}
            exploreHint={t("exploreHint")}
            cta={t("cta")}
            tabs={{
              dashboard: t("tabs.dashboard"),
              timeline: t("tabs.timeline"),
              passport: t("tabs.passport"),
              ai: t("tabs.ai"),
            }}
            dashboard={{
              greeting: t("dashboard.greeting"),
              fleet: t("dashboard.fleet"),
              vehiclesLabel: t("dashboard.metricVehicles").split("|")[0]!,
              vehiclesValue: 1,
              costsLabel: t("dashboard.metricCosts").split("|")[0]!,
              costsValue: 2140,
              dueLabel: t("dashboard.metricDue").split("|")[0]!,
              dueValue: 3,
              car: t("dashboard.car"),
              carMeta: t("dashboard.carMeta"),
              status: t("dashboard.status"),
            }}
            timeline={{
              heading: t("serviceBook.heading"),
              rows: serviceRows,
            }}
            passport={{
              heading: t("passport.heading"),
              body: t("passport.body"),
              share: t("passport.share"),
            }}
            ai={{
              heading: t("ai.heading"),
              tip: t("ai.tip"),
              detail: t("ai.detail"),
            }}
          />
        </Reveal>

        <p className="mt-6 text-center text-sm text-muted">
          <Link href="/sample" className="font-medium text-accent hover:underline">
            {t("openSample")}
          </Link>
        </p>
      </div>
    </section>
  );
}
