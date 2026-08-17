import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";
import { Clock } from "lucide-react";

export async function PrePurchaseReportSection() {
  const t = await getTranslations("landingPrePurchase");
  const items = t.raw("items") as string[];

  return (
    <section
      id="pre-purchase"
      className="landing-section-support scroll-mt-20 border-t border-border/80"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <Reveal className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-amber-200 uppercase">
            <Clock className="h-3.5 w-3.5" aria-hidden />
            {t("badge")}
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <Reveal key={item} delay={index * 40} as="li">
              <div className="rounded-xl border border-dashed border-border/80 bg-surface/40 px-4 py-3.5 text-sm text-foreground/85">
                {item}
              </div>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={120} className="mt-8">
          <p className="text-sm text-muted">{t("note")}</p>
        </Reveal>
      </div>
    </section>
  );
}
