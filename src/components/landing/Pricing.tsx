import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { PaymentMethodsBadges } from "@/components/landing/PaymentMethodsBadges";
import { Reveal } from "@/components/ui/Reveal";

const PLAN_KEYS = ["free", "premium", "pro"] as const;

export async function Pricing() {
  const t = await getTranslations("pricing");
  const user = await getSessionUser();

  return (
    <section
      id="pricing"
      className="section-band scroll-mt-20 border-t border-border/70 bg-surface text-foreground"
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
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">
            {t("trialNote")}
          </p>
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted">
            {t("annualNote")}
          </p>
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
                className={`relative flex flex-col rounded-xl border p-6 md:p-7 ${
                  featured
                    ? "border-accent/70 bg-steel text-hero-ink shadow-[0_24px_60px_-30px_rgba(15,122,98,0.55)] lg:-translate-y-1"
                    : "border-border/80 bg-background text-foreground shadow-[var(--shadow-soft)]"
                }`}
              >
                {featured ? (
                  <div
                    className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent"
                    aria-hidden
                  />
                ) : null}
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                    {t(`plans.${key}.name`)}
                  </h3>
                  {featured ? (
                    <span className="rounded-md bg-accent/15 px-2 py-1 text-[11px] font-semibold tracking-wide text-accent uppercase">
                      {t("featured")}
                    </span>
                  ) : null}
                </div>

                <p
                  className={`mt-3 text-sm leading-relaxed ${
                    featured ? "text-hero-ink/75" : "text-muted"
                  }`}
                >
                  {t(`plans.${key}.description`)}
                </p>

                <p className="mt-8 flex items-baseline gap-1">
                  <span className="font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight">
                    €{t(`plans.${key}.price`)}
                  </span>
                  <span
                    className={`text-sm ${featured ? "text-hero-ink/65" : "text-muted"}`}
                  >
                    {t("perMonth")}
                  </span>
                </p>

                <ul
                  className={`mt-8 flex flex-1 flex-col gap-3 text-sm ${
                    featured ? "text-hero-ink/85" : "text-muted"
                  }`}
                >
                  {features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span
                        className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                          featured ? "bg-accent" : "bg-steel/50"
                        }`}
                        aria-hidden
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={href}
                  className={`mt-10 inline-flex items-center justify-center rounded-lg px-4 py-3 text-sm font-semibold transition-all ${
                    featured
                      ? "btn-primary w-full"
                      : "w-full bg-steel text-hero-ink hover:brightness-125"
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
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
            {t("paymentMethodsHint")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
