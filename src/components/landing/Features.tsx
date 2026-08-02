import { getTranslations } from "next-intl/server";
import {
  BookOpen,
  CarFront,
  Sparkles,
  Wallet,
  QrCode,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";

const FEATURES: {
  key: "serviceBook" | "passport" | "ai" | "costs" | "qr";
  Icon: LucideIcon;
}[] = [
  { key: "serviceBook", Icon: BookOpen },
  { key: "passport", Icon: CarFront },
  { key: "ai", Icon: Sparkles },
  { key: "costs", Icon: Wallet },
  { key: "qr", Icon: QrCode },
];

export async function Features() {
  const t = await getTranslations("features");

  return (
    <section
      id="features"
      className="mesh-bg relative scroll-mt-20 border-t border-border/70 text-foreground"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-tight font-semibold tracking-tight text-foreground md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <ul className="mt-14 divide-y divide-border/70 border-y border-border/70">
          {FEATURES.map(({ key, Icon }, index) => (
            <Reveal key={key} as="li" delay={index * 60}>
              <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-start sm:gap-6 md:gap-8">
                <div className="flex shrink-0 items-center gap-4 sm:w-40">
                  <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-wider text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-border/80 bg-surface text-accent shadow-[var(--shadow-soft)]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                </div>
                <div className="min-w-0 flex-1 md:grid md:grid-cols-2 md:gap-8">
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground md:text-2xl">
                    {t(`items.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-muted md:mt-0">
                    {t(`items.${key}.description`)}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
