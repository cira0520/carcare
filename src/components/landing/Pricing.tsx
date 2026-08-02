import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { PaymentMethodsBadges } from "@/components/landing/PaymentMethodsBadges";
import { Reveal } from "@/components/ui/Reveal";
import { Check } from "lucide-react";

const PLAN_KEYS = ["free", "premium", "pro"] as const;

export async function Pricing() {
  const t = await getTranslations("pricing");
  const user = await getSessionUser();

  return (
    <section
      id="pricing"
      className="scroll-mt-20 border-t border-white/8 bg-[#070a10] text-white"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/60 md:text-lg">
            {t("subtitle")}
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-xs text-white/60">
            <span className="rounded-full bg-accent px-3 py-1 font-semibold text-white">
              {t("billingMonthly")}
            </span>
            <span className="px-2">{t("billingYearly")}</span>
            <span className="rounded-full bg-accent/15 px-2 py-0.5 text-accent">
              {t("saveBadge")}
            </span>
          </div>
          <p className="mt-3 text-sm text-white/45">{t("annualNote")}</p>
        </Reveal>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {PLAN_KEYS.map((key, index) => {
            const featured = key === "premium";
            const features = t.raw(`plans.${key}.features`) as string[];
            const href =
              key === "free"
                ? user
                  ? "/app/vehicles"
                  : "/register"
                : user
                  ? "/app/billing"
                  : "/register";

            return (
              <Reveal
                key={key}
                as="article"
                delay={index * 80}
                className={`hover-glow relative flex flex-col rounded-2xl border p-6 md:p-7 ${
                  featured
                    ? "border-accent bg-gradient-to-b from-accent/20 to-white/[0.03] shadow-[0_30px_70px_-28px_rgba(37,99,235,0.55)] lg:-translate-y-2"
                    : "border-white/10 bg-white/[0.03]"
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
                <p className="mt-2 text-sm text-white/55">
                  {t(`plans.${key}.description`)}
                </p>

                <p className="mt-8 flex items-baseline gap-1">
                  <span className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">
                    €{t(`plans.${key}.price`)}
                  </span>
                  <span className="text-sm text-white/45">{t("perMonth")}</span>
                </p>

                <ul className="mt-8 flex flex-1 flex-col gap-3 text-sm text-white/70">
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
                      : "w-full border border-white/15 bg-white/[0.04] text-white hover:border-accent/40 hover:bg-white/[0.07]"
                  }`}
                >
                  {key === "free"
                    ? t("ctaFree")
                    : user
                      ? t("ctaManage")
                      : t("cta")}
                </Link>
              </Reveal>
            );
          })}
        </div>

        <Reveal delay={120}>
          <PaymentMethodsBadges
            className="mt-12"
            label={t("paymentMethodsLabel")}
            methods={t.raw("paymentMethods") as string[]}
            badge={t("paymentMethodsSoon")}
          />
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/45">
            {t("paymentMethodsHint")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
