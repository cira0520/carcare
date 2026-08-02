import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/ui/Reveal";

export async function FaqSection() {
  const t = await getTranslations("faq");
  const items = t.raw("items") as { q: string; a: string }[];

  return (
    <section
      id="faq"
      className="section-band scroll-mt-20 border-t border-border/70 bg-background text-foreground"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <Reveal delay={80} className="mt-12 divide-y divide-border/80 border-y border-border/80">
          {items.map((item) => (
            <details key={item.q} className="group py-5 open:bg-transparent">
              <summary className="cursor-pointer list-none font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                <span className="flex items-start justify-between gap-4">
                  <span>{item.q}</span>
                  <span
                    className="mt-0.5 text-accent transition group-open:rotate-45"
                    aria-hidden
                  >
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted md:text-base">
                {item.a}
              </p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
