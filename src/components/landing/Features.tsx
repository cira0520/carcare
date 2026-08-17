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
  tone: string;
}[] = [
  { key: "serviceBook", Icon: BookOpen, tone: "text-sky-400 border-sky-400/30" },
  { key: "passport", Icon: CarFront, tone: "text-blue-400 border-blue-400/30" },
  { key: "ai", Icon: Sparkles, tone: "text-indigo-300 border-indigo-300/30" },
  { key: "costs", Icon: Wallet, tone: "text-cyan-300 border-cyan-300/30" },
  { key: "qr", Icon: QrCode, tone: "text-violet-300 border-violet-300/30" },
];

export async function Features() {
  const t = await getTranslations("features");

  return (
    <section
      id="features"
      className="landing-section-support relative scroll-mt-20 border-t border-border/80"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 md:px-8 md:py-16">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-muted uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight md:text-3xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/60 md:text-lg">
            {t("subtitle")}
          </p>
        </Reveal>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {FEATURES.map(({ key, Icon, tone }, index) => (
            <Reveal
              key={key}
              as="li"
              delay={index * 60}
              className={`hover-glow landing-card rounded-2xl p-5 ${
                index < 2 ? "lg:col-span-3" : "lg:col-span-2"
              }`}
            >
              <span
                className={`feature-icon inline-flex h-11 w-11 items-center justify-center rounded-xl border bg-accent/10 dark:bg-black/20 ${tone}`}
              >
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
