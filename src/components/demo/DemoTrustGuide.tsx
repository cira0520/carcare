"use client";

import { useTranslations } from "next-intl";
import {
  HistoryTrustMeter,
  VerificationBadge,
} from "@/features/service-book/VerificationBadge";
import { VERIFICATION_STATUSES } from "@/lib/db/schema/service-records";
import type { VerificationStatus } from "@/lib/db/schema/service-records";
import {
  DEMO_MARKETPLACE_TIER_ORDER,
  DEMO_UNVERIFIED_SERVICES,
  DEMO_UNVERIFIED_TRUST,
  DEMO_VERIFIED_SERVICES,
  DEMO_VERIFIED_TRUST,
  type DemoMarketplaceTierKey,
  type DemoTrustServiceSample,
} from "@/components/demo/demoTrustData";
import { ShieldCheck, ShieldOff, Store } from "lucide-react";

type DemoTrustGuideSection = "compare" | "verification" | "marketplace";

type DemoTrustGuideProps = {
  sections?: DemoTrustGuideSection[];
};

const TIER_BADGE_CLASS: Record<DemoMarketplaceTierKey, string> = {
  basic: "border-zinc-500/40 bg-zinc-500/10 text-zinc-300",
  verified: "border-sky-500/40 bg-sky-500/10 text-sky-300",
  certified: "border-violet-500/40 bg-violet-500/10 text-violet-300",
};

function ServiceSampleList({
  services,
  labelForStatus,
  labelForType,
}: {
  services: DemoTrustServiceSample[];
  labelForStatus: (status: VerificationStatus) => string;
  labelForType: (type: string) => string;
}) {
  return (
    <ul className="mt-4 space-y-2">
      {services.map((service) => (
        <li
          key={service.id}
          className="rounded-lg border border-border/70 bg-background/40 px-3 py-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium text-foreground">
              {labelForType(service.type)}
            </p>
            <VerificationBadge
              status={service.verificationStatus}
              label={labelForStatus(service.verificationStatus)}
              size="sm"
            />
          </div>
          <p className="mt-1 text-xs text-muted">
            {service.servedAt}
            {service.workshop ? ` · ${service.workshop}` : ""}
          </p>
        </li>
      ))}
    </ul>
  );
}

export function DemoTrustGuide({
  sections = ["compare", "verification", "marketplace"],
}: DemoTrustGuideProps) {
  const t = useTranslations("demo.trustGuide");
  const ts = useTranslations("services");

  const verificationLegend = Object.fromEntries(
    VERIFICATION_STATUSES.map((status) => [
      status,
      ts(`verification.${status}`),
    ]),
  ) as Record<VerificationStatus, string>;

  const labelForType = (type: string) => {
    const known = [
      "oil",
      "filters",
      "brakes",
      "tires",
      "major_service",
      "small_service",
      "repairs",
    ] as const;
    if ((known as readonly string[]).includes(type)) {
      return ts(`types.${type as (typeof known)[number]}`);
    }
    return type;
  };

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
          {t("eyebrow")}
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold sm:text-2xl">
          {t("title")}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted">{t("intro")}</p>
      </header>

      {sections.includes("compare") ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <article className="dash-card overflow-hidden rounded-xl border border-emerald-500/30">
            <div className="flex items-start gap-3 border-b border-emerald-500/20 bg-emerald-500/10 px-4 py-4 sm:px-5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="h-5 w-5" strokeWidth={2} aria-hidden />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-emerald-400 uppercase">
                  {t("verified.badge")}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold">
                  {t("verified.title")}
                </h3>
                <p className="mt-1 text-sm text-muted">{t("verified.body")}</p>
              </div>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <HistoryTrustMeter
                trust={DEMO_VERIFIED_TRUST}
                title={ts("trust.title")}
                subtitle={ts("trust.subtitle")}
                scoreLabel={ts("trust.scoreLabel", { count: DEMO_VERIFIED_TRUST.total })}
                levelLabel={ts(`trust.levels.${DEMO_VERIFIED_TRUST.level}`)}
                legend={verificationLegend}
              />
              <ServiceSampleList
                services={DEMO_VERIFIED_SERVICES}
                labelForStatus={(status) => ts(`verification.${status}`)}
                labelForType={labelForType}
              />
              <p className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-2.5 text-sm text-foreground">
                {t("verified.verdict")}
              </p>
            </div>
          </article>

          <article className="dash-card overflow-hidden rounded-xl border border-zinc-500/30">
            <div className="flex items-start gap-3 border-b border-zinc-500/20 bg-zinc-500/10 px-4 py-4 sm:px-5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-500/20 text-zinc-400">
                <ShieldOff className="h-5 w-5" strokeWidth={2} aria-hidden />
              </span>
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] text-zinc-400 uppercase">
                  {t("unverified.badge")}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold">
                  {t("unverified.title")}
                </h3>
                <p className="mt-1 text-sm text-muted">{t("unverified.body")}</p>
              </div>
            </div>
            <div className="space-y-4 p-4 sm:p-5">
              <HistoryTrustMeter
                trust={DEMO_UNVERIFIED_TRUST}
                title={ts("trust.title")}
                subtitle={ts("trust.subtitle")}
                scoreLabel={ts("trust.scoreLabel", { count: DEMO_UNVERIFIED_TRUST.total })}
                levelLabel={ts(`trust.levels.${DEMO_UNVERIFIED_TRUST.level}`)}
                legend={verificationLegend}
              />
              <ServiceSampleList
                services={DEMO_UNVERIFIED_SERVICES}
                labelForStatus={(status) => ts(`verification.${status}`)}
                labelForType={labelForType}
              />
              <p className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-3 py-2.5 text-sm text-foreground">
                {t("unverified.verdict")}
              </p>
            </div>
          </article>
        </section>
      ) : null}

      {sections.includes("verification") ? (
        <section className="dash-card rounded-xl p-4 sm:p-5">
          <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold">
            {t("verificationTitle")}
          </h3>
          <p className="mt-1 text-sm text-muted">{t("verificationIntro")}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {VERIFICATION_STATUSES.map((status) => (
              <li
                key={status}
                className="rounded-lg border border-border/70 bg-background/40 px-3 py-3"
              >
                <VerificationBadge
                  status={status}
                  label={ts(`verification.${status}`)}
                  size="md"
                />
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t(`verificationDesc.${status}`)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {sections.includes("marketplace") ? (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-accent" strokeWidth={2} aria-hidden />
            <h3 className="font-[family-name:var(--font-display)] text-lg font-semibold">
              {t("marketplaceTitle")}
            </h3>
          </div>
          <p className="text-sm text-muted">{t("marketplaceIntro")}</p>
          <div className="grid gap-4 lg:grid-cols-3">
            {DEMO_MARKETPLACE_TIER_ORDER.map((tier) => (
              <article
                key={tier}
                className={`dash-card rounded-xl border p-4 sm:p-5 ${TIER_BADGE_CLASS[tier]}`}
              >
                <span
                  className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-semibold ${TIER_BADGE_CLASS[tier]}`}
                >
                  {t(`marketplaceTiers.${tier}.badge`)}
                </span>
                <p className="mt-3 font-[family-name:var(--font-display)] text-base font-semibold text-foreground">
                  BMW 520d · 2019
                </p>
                <p className="mt-1 text-sm text-muted">{t(`marketplaceTiers.${tier}.listing`)}</p>
                <ul className="mt-4 space-y-1.5 text-sm text-muted">
                  {(t.raw(`marketplaceTiers.${tier}.includes`) as string[]).map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-70" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  {t(`marketplaceTiers.${tier}.buyerNote`)}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
