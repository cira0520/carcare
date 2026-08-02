import { getTranslations } from "next-intl/server";
import { CarFront, Wrench, QrCode } from "lucide-react";

const STEPS = [
  { key: "add", Icon: CarFront },
  { key: "record", Icon: Wrench },
  { key: "share", Icon: QrCode },
] as const;

export async function HowItWorks() {
  const t = await getTranslations("howItWorks");

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-t border-border/70 bg-background text-foreground"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl leading-tight font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {STEPS.map(({ key, Icon }, index) => (
            <li key={key} className="relative">
              <div className="flex items-center gap-3">
                <span className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-wider text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
              </div>
              <h3 className="mt-5 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                {t(`steps.${key}.title`)}
              </h3>
              <p className="mt-2 text-base leading-relaxed text-muted">
                {t(`steps.${key}.description`)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
