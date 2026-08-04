import { getTranslations } from "next-intl/server";
import {
  BadgeDollarSign,
  FileCheck2,
  Handshake,
  BellRing,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const ITEMS: {
  key: "resale" | "proof" | "trust" | "reminders";
  Icon: LucideIcon;
}[] = [
  { key: "resale", Icon: BadgeDollarSign },
  { key: "proof", Icon: FileCheck2 },
  { key: "trust", Icon: Handshake },
  { key: "reminders", Icon: BellRing },
];

export async function WhyItMatters() {
  const t = await getTranslations("whyItMatters");

  return (
    <section
      id="why"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/80 landing-section"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_20%_0%,rgba(37,99,235,0.18),transparent_60%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <Reveal className="max-w-2xl">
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

        <ul className="mt-12 grid gap-4 sm:grid-cols-2">
          {ITEMS.map(({ key, Icon }, index) => (
            <Reveal
              key={key}
              as="li"
              delay={index * 70}
              className="hover-glow rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
              </span>
              <h3 className="mt-4 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
                {t(`items.${key}.title`)}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/55">
                {t(`items.${key}.description`)}
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
