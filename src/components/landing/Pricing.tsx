import { getTranslations } from "next-intl/server";
import { getSessionUser } from "@/lib/auth/session";
import {
  LemonSqueezyBadge,
  NowPaymentsBadge,
} from "@/components/landing/PaymentGateways";
import { PricingComparisonTable } from "@/components/landing/PricingComparisonTable";
import { PricingCards } from "@/components/landing/PricingCards";
import { Reveal } from "@/components/ui/Reveal";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";
import { isActiveProviderCheckoutLive } from "@/features/billing/providers";

export async function Pricing() {
  const t = await getTranslations("pricing");
  const user = await getSessionUser();
  const [catalog, lemonLive] = await Promise.all([
    resolvePublicPriceCatalog(),
    isActiveProviderCheckoutLive(),
  ]);

  const plans = {
    free: {
      name: t("plans.free.name"),
      description: t("plans.free.description"),
      features: t.raw("plans.free.features") as string[],
    },
    premium: {
      name: t("plans.premium.name"),
      description: t("plans.premium.description"),
      features: t.raw("plans.premium.features") as string[],
    },
    pro: {
      name: t("plans.pro.name"),
      description: t("plans.pro.description"),
      features: t.raw("plans.pro.features") as string[],
    },
    business: {
      name: t("plans.business.name"),
      description: t("plans.business.description"),
      features: t.raw("plans.business.features") as string[],
    },
    enterprise: {
      name: t("plans.enterprise.name"),
      description: t("plans.enterprise.description"),
      features: t.raw("plans.enterprise.features") as string[],
    },
  };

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
        </Reveal>

        <PricingCards
          catalog={catalog}
          signedIn={Boolean(user)}
          labels={{
            perMonth: t("perMonth"),
            perYear: t("perYear"),
            monthly: t("intervalMonthly"),
            annual: t("intervalAnnual"),
            savePercent: t("savePercent"),
            equivMonthly: t("equivMonthly"),
            featured: t("featured"),
            cta: t("cta"),
            ctaFree: t("ctaFree"),
            ctaBusiness: t("ctaBusiness"),
            ctaEnterprise: t("ctaEnterprise"),
            ctaManage: t("ctaManage"),
            annualNote: t("annualNote"),
            contactPrice: t("contactPrice"),
            plans,
          }}
        />

        <PricingComparisonTable
          title={t("comparison.title")}
          subtitle={t("comparison.subtitle")}
          featureLabel={t("comparison.feature")}
          freeName={t("plans.free.name")}
          plusName={t("plans.premium.name")}
          proName={t("plans.pro.name")}
          rows={(
            t.raw("comparison.rows") as {
              label: string;
              free: boolean | string;
              plus: boolean | string;
              pro: boolean | string;
            }[]
          ).map((row) => ({
            label: row.label,
            free: row.free,
            plus: row.plus,
            pro: row.pro,
          }))}
        />

        <Reveal delay={100} className="landing-card mt-10 rounded-2xl p-6">
          <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold">
            {t("addOns.title")}
          </h3>
          <p className="mt-2 text-sm text-muted dark:text-white/55">
            {t("addOns.subtitle")}
          </p>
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

        <Reveal delay={120} className="mt-10">
          <p className="text-xs text-muted">{t("paymentMethodsLabel")}</p>
          <ul
            className="mt-2 flex flex-wrap gap-2"
            aria-label={t("paymentMethodsLabel")}
          >
            {(t.raw("paymentMethods") as string[]).map((name) => (
              <li
                key={name}
                className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {name}
              </li>
            ))}
            <li className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground">
              Crypto
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <LemonSqueezyBadge />
            <NowPaymentsBadge />
          </div>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted dark:text-white/45">
            {lemonLive
              ? t("paymentMethodsHintLive")
              : t("paymentMethodsHint")}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
