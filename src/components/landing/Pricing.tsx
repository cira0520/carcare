import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { PaymentMethodsBadges } from "@/components/landing/PaymentMethodsBadges";
import { Reveal } from "@/components/ui/Reveal";
import { Check } from "lucide-react";

// `premium` is the compatibility slug for the customer-facing Plus plan.
const PLAN_KEYS = ["free", "premium", "pro", "business"] as const;

export async function Pricing() {
  const t = await getTranslations("pricing");
  const user = await getSessionUser();

  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-t border-border/80 landing-section"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted dark:text-white/60 md:text-lg">
            {t("subtitle")}
          </p>
          <p className="mt-5 text-sm text-muted dark:text-white/50">{t("annualNote")}</p>
        </Reveal>

        <div className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PLAN_KEYS.map((key, index) => {
            const featured = key === "premium";
            const features = t.raw(`plans.${key}.features`) as string[];
            const href =
              key === "business"
                ? user
                  ? "/workshop/onboarding"
                  : "/register?intent=workshop"
                : key === "free"
                ? user
                  ? "/app/vehicles"
                  : "/register?intent=driver"
                : user
                  ? "/app/billing"
                  : "/register?intent=driver";

            return (
              <Reveal
                key={key}
                as="article"
                delay={index * 80}
                className={`hover-glow relative flex flex-col rounded-2xl p-6 md:p-7 ${
                  featured
                    ? "border border-accent bg-gradient-to-b from-accent/10 to-surface shadow-[0_20px_50px_-24px_rgba(37,99,235,0.35)] dark:from-accent/20 dark:to-white/[0.03] dark:shadow-[0_30px_70px_-28px_rgba(37,99,235,0.55)]"
                    : "landing-card"
                }`}
              >
                {featured ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-[10px] font-bold tracking-wide text-white uppercase">
                    {t("featured")}
                  </span>
                ) : null}

                <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                  {t(`plans.${key}.name`)}
                </h3>
                <p className="mt-2 text-sm text-muted dark:text-white/55">
                  {t(`plans.${key}.description`)}
                </p>

                <p className="mt-8 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">
                    €{t(`plans.${key}.price`)}
                  </span>
                  <span className="text-sm text-muted dark:text-white/45">{t("perMonth")}</span>
                </p>
                {key === "premium" || key === "pro" ? (
                  <p className="mt-2 text-sm font-medium text-accent dark:text-sky-200/90">
                    {t(`plans.${key}.yearly`)}
                  </p>
                ) : null}

                <ul className="mt-8 flex flex-1 flex-col gap-3 text-sm text-foreground/80 dark:text-white/70">
                  {features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        strokeWidth={2}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={href}
                  className={`mt-10 inline-flex items-center justify-center rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    featured
                      ? "btn-primary w-full"
                      : "w-full border border-border bg-surface text-foreground hover:border-accent/40 hover:bg-accent/5 dark:border-white/15 dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.07]"
                  }`}
                >
                  {key === "business"
                    ? t("ctaBusiness")
                    : key === "free"
                    ? t("ctaFree")
                    : user
                      ? t("ctaManage")
                      : t("cta")}
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={100} className="landing-card mt-10 rounded-2xl p-6">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold">
            {t("addOns.title")}
          </h3>
          <p className="mt-2 text-sm text-muted dark:text-white/55">{t("addOns.subtitle")}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(t.raw("addOns.items") as string[]).map((item) => (
              <div
                key={item}
                className="rounded-xl border border-dashed border-border bg-surface px-4 py-3 text-sm text-foreground/80 dark:border-white/15 dark:bg-black/10 dark:text-white/70"
              >
                {item}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted dark:text-white/40">
            {t("addOns.note")}
          </p>
        </Reveal>

        <Reveal delay={120}>
          <PaymentMethodsBadges
            className="mt-12"
            label={t("paymentMethodsLabel")}
            methods={t.raw("paymentMethods") as string[]}
            badge={t("paymentMethodsSoon")}
          />
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted dark:text-white/45">
            {t("paymentMethodsHint")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
