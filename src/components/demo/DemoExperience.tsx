"use client";

import { useMemo, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { DrawChart } from "@/components/ui/DrawChart";
import {
  DEMO_VIN,
  DEMO_ASSISTANT_REPLIES,
  DEMO_FUEL_LOGS,
  DEMO_MARKETPLACE_LISTING,
  mockVinDecode,
} from "@/components/demo/demoData";
import type { DemoProfile, DemoProfileId } from "@/components/demo/demoProfiles";
import {
  applyDemoPrices,
  getDemoProfile,
  marketplaceTierLabel,
} from "@/components/demo/demoProfiles";
import { DemoBusinessExperience } from "@/components/demo/DemoBusinessExperience";
import { DemoMobileNav } from "@/components/demo/DemoMobileNav";
import { OpenPassportLink } from "@/features/passport/OpenPassportLink";
import { passportPublicPath } from "@/features/passport/token";
import {
  HistoryTrustMeter,
  VerificationBadge,
} from "@/features/service-book/VerificationBadge";
import {
  DEMO_VERIFIED_TRUST,
} from "@/components/demo/demoTrustData";
import { DemoTrustGuide } from "@/components/demo/DemoTrustGuide";
import { DemoLocked } from "@/components/demo/DemoLocked";
import {
  DemoProfilePicker,
  DemoProfileSwitcher,
} from "@/components/demo/DemoProfilePicker";
import {
  LayoutDashboard,
  Car,
  Wallet,
  Bell,
  Sparkles,
  CreditCard,
  User,
  LogOut,
  Gauge,
  TriangleAlert,
  Wrench,
  Fuel,
  Store,
  QrCode,
  ScanSearch,
  FileText,
  ShieldCheck,
  Download,
  type LucideIcon,
} from "lucide-react";

type DemoTab =
  | "dashboard"
  | "vehicles"
  | "expenses"
  | "fuel"
  | "reminders"
  | "assistant"
  | "marketplace"
  | "passport"
  | "vin"
  | "billing"
  | "profile";

const NAV: { key: DemoTab; Icon: LucideIcon }[] = [
  { key: "dashboard", Icon: LayoutDashboard },
  { key: "vehicles", Icon: Car },
  { key: "expenses", Icon: Wallet },
  { key: "fuel", Icon: Fuel },
  { key: "reminders", Icon: Bell },
  { key: "assistant", Icon: Sparkles },
  { key: "marketplace", Icon: Store },
  { key: "passport", Icon: QrCode },
  { key: "vin", Icon: ScanSearch },
  { key: "billing", Icon: CreditCard },
  { key: "profile", Icon: User },
];

export function DemoExperience({
  priceOverrides,
}: {
  priceOverrides?: {
    free?: number | null;
    premium?: number | null;
    pro?: number | null;
    business?: number | null;
  };
} = {}) {
  const t = useTranslations("demo");
  const [entered, setEntered] = useState(false);
  const [pending, startTransition] = useTransition();
  const [tab, setTab] = useState<DemoTab>("dashboard");
  const [profileId, setProfileId] = useState<DemoProfileId>("pro");
  const profiles = useMemo(
    () => applyDemoPrices(priceOverrides ?? {}),
    [priceOverrides],
  );
  const profile = profiles[profileId];

  function enterDemo(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => {
      setEntered(true);
      setTab("dashboard");
    });
  }

  function switchProfile(id: DemoProfileId) {
    setProfileId(id);
    setTab("dashboard");
  }

  if (!entered) {
    return (
      <div className="relative min-h-screen overflow-hidden app-shell-bg text-foreground">
        <div
          className="absolute -right-20 top-10 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-[90px]"
          aria-hidden
        />
        <div className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-12">
          <div className="mb-8 flex justify-center">
            <BrandLogo variant="header" tone="onDark" />
          </div>

          <div className="glass rounded-2xl p-6 shadow-[var(--shadow-soft)] md:p-8">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
              {t("badge")}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
              {t("loginTitle")}
            </h1>
            <p className="mt-2 text-sm text-muted">{t("loginSubtitle")}</p>

            <form onSubmit={enterDemo} className="mt-6 flex flex-col gap-4">
              <DemoProfilePicker
                value={profileId}
                onChange={setProfileId}
                profiles={profiles}
              />

              <p className="rounded-lg border border-accent/25 bg-accent/10 px-3 py-2 text-xs text-foreground/90">
                {t("hint")}
              </p>

              <button type="submit" disabled={pending} className="btn-primary w-full">
                {pending ? t("entering") : t("enter")}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted">
              {t("wantReal")}{" "}
              <Link href="/register" className="font-medium text-accent hover:underline">
                {t("createAccount")}
              </Link>
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (profile.kind === "business") {
    return (
      <DemoBusinessExperience
        profile={profile}
        profiles={profiles}
        onProfileChange={switchProfile}
        onExit={() => setEntered(false)}
      />
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden app-shell-bg text-foreground">
      <div className="border-b border-accent/30 bg-accent/15 px-4 py-2 text-center text-xs sm:px-5 sm:text-sm md:px-8">
        <span className="font-medium text-accent">{t("bannerTitle")}</span>
        <span className="mx-1.5 text-muted sm:mx-2">·</span>
        <span className="text-muted">
          {t("profiles.viewingAs", { plan: profile.displayName })}
        </span>
      </div>

      <header className="sticky top-0 z-40 glass-nav">
        <div className="mx-auto max-w-6xl px-4 sm:px-5 md:px-8">
          <div className="flex flex-col gap-3 py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <BrandLogo variant="header" tone="onDark" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent">
                {profile.displayName}
              </span>
              <DemoProfileSwitcher
                value={profileId}
                onChange={switchProfile}
                profiles={profiles}
              />
              <button
                type="button"
                onClick={() => setEntered(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/50 px-3 text-sm font-medium"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                <span className="hidden sm:inline">{t("exit")}</span>
              </button>
            </div>
          </div>
          <DemoMobileNav
            items={NAV}
            active={tab}
            onSelect={setTab}
            labelFor={(key) => t(`nav.${key}`)}
            ariaLabel={t("navLabel")}
            menuLabel={t("navMenu")}
            closeLabel={t("navClose")}
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-8 md:px-8 md:py-10">
        {tab === "dashboard" ? <DemoDashboard t={t} profile={profile} /> : null}
        {tab === "vehicles" ? <DemoVehicles t={t} profile={profile} /> : null}
        {tab === "expenses" ? <DemoExpenses t={t} /> : null}
        {tab === "fuel" ? <DemoFuel t={t} /> : null}
        {tab === "reminders" ? <DemoReminders t={t} profile={profile} /> : null}
        {tab === "assistant" ? <DemoAssistant t={t} profile={profile} /> : null}
        {tab === "marketplace" ? <DemoMarketplace t={t} profile={profile} /> : null}
        {tab === "passport" ? <DemoPassport t={t} profile={profile} /> : null}
        {tab === "vin" ? <DemoVin t={t} profile={profile} /> : null}
        {tab === "billing" ? <DemoBilling t={t} profile={profile} /> : null}
        {tab === "profile" ? (
          <DemoProfile
            t={t}
            profile={profile}
            profiles={profiles}
            onProfileChange={switchProfile}
          />
        ) : null}
      </main>
    </div>
  );
}

type DemoT = {
  (key: string): string;
  (key: string, values: Record<string, string | number>): string;
};

const ALL_CARS = [
  { key: "bmw", vin: DEMO_VIN },
  { key: "focus", vin: null as string | null },
] as const;

function visibleCars(profile: DemoProfile) {
  return ALL_CARS.map((car, index) => ({
    ...car,
    locked: index >= profile.vehicleSlotsShown,
  }));
}

function DemoDashboard({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const ent = profile.entitlements!;
  const cars = visibleCars(profile);
  const metrics = useMemo(
    () => [
      {
        label: t("dash.metricVehicles"),
        value: `${Math.min(profile.vehicleSlotsShown, ALL_CARS.length)} / ${ent.maxVehicles}`,
        Icon: Car,
      },
      { label: t("dash.metricKm"), value: profile.id === "free" ? "124,500 km" : "186,200 km", Icon: Gauge },
      { label: t("dash.metricCosts"), value: profile.id === "free" ? "€746" : "€2,140", Icon: Wallet },
      { label: t("dash.metricDue"), value: "1", Icon: TriangleAlert },
    ],
    [t, profile, ent.maxVehicles],
  );

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-steel text-hero-ink shadow-[var(--shadow-soft)]">
        <div className="absolute inset-0 mesh-bg-dark opacity-90" aria-hidden />
        <div className="relative px-6 py-8 md:px-10 md:py-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            {t("dash.eyebrow")}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight md:text-4xl">
            {t("dash.greeting")}
          </h1>
          <p className="mt-2 max-w-lg text-hero-ink/70">
            {t(`profiles.${profile.id}.dashboard`)}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-accent">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            {t("profiles.viewingAs", { plan: profile.displayName })}
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3 border-t border-white/10 pt-8 lg:grid-cols-4 sm:gap-6">
            {metrics.map(({ label, value, Icon }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <p className="text-xs tracking-[0.14em] text-hero-ink/55 uppercase">{label}</p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold">{t("dash.fleet")}</h2>
        <ul className="mt-4 space-y-4">
          {cars.map(({ key, vin, locked }) => {
            const card = (
              <li key={key} className="hover-glow dash-card overflow-hidden rounded-xl">
                <div className="grid lg:grid-cols-[11rem_1fr]">
                  <div className="flex min-h-[8rem] items-center justify-center bg-[linear-gradient(135deg,#1e3a5f_0%,#0f172a_100%)]">
                    <Car className="h-10 w-10 text-accent/70" strokeWidth={1.5} />
                  </div>
                  <div className="p-5">
                    <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                      {t(`cars.${key}.name`)}
                    </p>
                    <p className="mt-1 text-sm text-muted">{t(`cars.${key}.meta`)}</p>
                    {vin ? <p className="mt-1 font-mono text-xs text-muted">{vin}</p> : null}
                    <p className="mt-4 text-sm text-muted">
                      {t("dash.lastService")}: {t(`cars.${key}.service`)}
                    </p>
                  </div>
                </div>
              </li>
            );

            if (!locked) return card;

            return (
              <DemoLocked
                key={key}
                title={t("profiles.lockedVehicleTitle")}
                body={t("profiles.lockedVehicleBody", { plan: getDemoProfile("plus").displayName })}
                requiredPlan="plus"
                planLabel={t("profiles.requiresPlus")}
              >
                {card}
              </DemoLocked>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

function DemoVehicles({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const pdf = profile.entitlements!.pdfReports;
  const ts = useTranslations("services");

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">{t("nav.vehicles")}</h1>
        <p className="mt-1 text-sm text-muted">{t("vehicles.subtitle")}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {visibleCars(profile).map(({ key, vin, locked }) => {
          const isVerifiedDemo = key === "bmw";
          const inner = (
            <li className="hover-glow dash-card rounded-xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                  {t(`cars.${key}.name`)}
                </p>
                {isVerifiedDemo ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                    <ShieldCheck className="h-3 w-3" aria-hidden />
                    CarCare Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                    <ShieldCheck className="h-3 w-3" aria-hidden />
                    Verified
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-muted">{t(`cars.${key}.meta`)}</p>
              {vin ? <p className="mt-2 font-mono text-xs text-muted">{vin}</p> : null}
              <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent">
                <Wrench className="h-4 w-4" strokeWidth={1.75} />
                {t(`cars.${key}.service`)}
              </p>
              {isVerifiedDemo ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <VerificationBadge
                    status="workshop_confirmed"
                    label={ts("verification.workshop_confirmed")}
                  />
                  <span className="rounded-md bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                    {ts("trust.levels.excellent")} · {DEMO_VERIFIED_TRUST.score}%
                  </span>
                </div>
              ) : null}
              {pdf ? (
                <button
                  type="button"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden />
                  {t("vehicles.pdfDownload")}
                </button>
              ) : null}
            </li>
          );

          if (locked) {
            return (
              <DemoLocked
                key={key}
                title={t("profiles.lockedVehicleTitle")}
                body={t("profiles.lockedVehicleBody", { plan: getDemoProfile("plus").displayName })}
                requiredPlan="plus"
                planLabel={t("profiles.requiresPlus")}
              />
            );
          }

          if (!pdf) {
            return (
              <div key={key}>
                {inner}
                <DemoLocked
                  className="mt-3"
                  title={t("profiles.lockedPdfTitle")}
                  body={t("profiles.lockedPdfBody")}
                  requiredPlan="plus"
                  planLabel={t("profiles.requiresPlus")}
                />
              </div>
            );
          }

          return <div key={key}>{inner}</div>;
        })}
      </ul>
      <DemoTrustGuide sections={["compare", "verification"]} />
    </div>
  );
}

function DemoExpenses({ t }: { t: DemoT }) {
  const rows = [
    { label: t("expenses.rows.fuel"), amount: "€86", date: "28 Mar" },
    { label: t("expenses.rows.service"), amount: "€240", date: "12 Mar" },
    { label: t("expenses.rows.insurance"), amount: "€420", date: "01 Feb" },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.expenses")}</h1>
        <p className="mt-1 text-sm text-muted">{t("expenses.subtitle")}</p>
      </header>
      <div className="dash-card rounded-xl p-5">
        <DrawChart />
      </div>
      <ul className="divide-y divide-border dash-card rounded-xl">
        {rows.map((row) => (
          <li key={row.label} className="flex items-center justify-between px-4 py-3.5 text-sm">
            <div>
              <p className="font-medium">{row.label}</p>
              <p className="text-xs text-muted">{row.date}</p>
            </div>
            <p className="font-semibold tabular-nums">{row.amount}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoFuel({ t }: { t: DemoT }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.fuel")}</h1>
        <p className="mt-1 text-sm text-muted">{t("fuel.subtitle")}</p>
      </header>
      <ul className="divide-y divide-border dash-card rounded-xl">
        {DEMO_FUEL_LOGS.map((log) => (
          <li key={log.id} className="px-4 py-3.5 text-sm">
            <div className="flex justify-between gap-3">
              <div>
                <p className="font-medium">{log.vehicle}</p>
                <p className="text-xs text-muted">{log.date} · {log.liters} L</p>
              </div>
              <p className="font-semibold">€{log.total}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoReminders({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const items: { title: string; when: string; tone: "due" | "ok" }[] = [
    { title: t("reminders.items.oil"), when: t("reminders.items.oilWhen"), tone: "due" },
  ];
  if (profile.id !== "free") {
    items.push({
      title: t("reminders.items.reg"),
      when: t("reminders.items.regWhen"),
      tone: "ok",
    });
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.reminders")}</h1>
        <p className="mt-1 text-sm text-muted">{t("reminders.subtitle")}</p>
      </header>
      <ul className="divide-y divide-border dash-card rounded-xl">
        {items.map((item) => (
          <li key={item.title} className="flex items-center justify-between px-4 py-3.5">
            <div>
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted">{item.when}</p>
            </div>
            <span className="rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent">
              {item.tone === "due" ? t("reminders.dueSoon") : t("reminders.scheduled")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type ChatMessage = { role: "user" | "assistant"; content: string };

function DemoAssistant({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const ent = profile.entitlements!;
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "user", content: t("assistant.user") },
    { role: "assistant", content: t("assistant.reply") },
  ]);
  const atLimit = profile.aiUsed >= ent.aiMonthly;

  function pickReply(text: string): string {
    if (!ent.aiAdvanced && text.length > 80) {
      return t("profiles.aiBasicOnly");
    }
    const lower = text.toLowerCase();
    if (lower.includes("vin")) return DEMO_ASSISTANT_REPLIES.vin;
    if (lower.includes("pdf")) return ent.pdfReports ? DEMO_ASSISTANT_REPLIES.pdf : t("profiles.lockedPdfBody");
    if (lower.includes("market")) return ent.marketplaceAi ? DEMO_ASSISTANT_REPLIES.marketplace : t("profiles.lockedMarketplaceBody");
    return DEMO_ASSISTANT_REPLIES.default;
  }

  function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (atLimit) return;
    const trimmed = input.trim();
    if (!trimmed) return;
    setMessages((prev) => [
      ...prev,
      { role: "user", content: trimmed },
      { role: "assistant", content: pickReply(trimmed) },
    ]);
    setInput("");
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.assistant")}</h1>
        <p className="mt-1 text-sm text-muted">{t(`profiles.${profile.id}.assistant`)}</p>
        <p className="mt-2 text-xs text-accent">
          {t("assistant.quota", { used: profile.aiUsed, limit: ent.aiMonthly })}
        </p>
      </header>
      <div className="dash-card space-y-4 rounded-xl p-5">
        {messages.map((msg, i) => (
          <div
            key={`${msg.role}-${i}`}
            className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
              msg.role === "user" ? "bg-accent/15" : "ml-auto border border-border/80 bg-background/70 text-muted"
            }`}
          >
            {msg.content}
          </div>
        ))}
        {atLimit ? (
          <DemoLocked
            title={t("profiles.lockedAiTitle")}
            body={t("profiles.lockedAiBody", { plan: getDemoProfile("plus").displayName })}
            requiredPlan="plus"
            planLabel={t("profiles.requiresPlus")}
          />
        ) : (
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-border/60 pt-4">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("assistant.placeholder")}
              className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
            />
            <button type="submit" className="btn-primary">{t("assistant.send")}</button>
          </form>
        )}
      </div>
    </div>
  );
}

function DemoMarketplace({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const ent = profile.entitlements!;
  const tier = marketplaceTierLabel(ent.marketplaceMaxTrustTier);
  const listing = DEMO_MARKETPLACE_LISTING;
  const showCertified = ent.marketplaceCertifiedBadge;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.marketplace")}</h1>
        <p className="mt-1 text-sm text-muted">{t(`profiles.${profile.id}.marketplace`)}</p>
      </header>

      <DemoTrustGuide sections={["marketplace", "compare", "verification"]} />

      <section className="space-y-4 border-t border-border/60 pt-8">
        <h2 className="font-[family-name:var(--font-display)] text-lg font-semibold">
          {t("marketplace.yourListing")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="dash-card rounded-xl p-4">
            <p className="text-xs text-muted">{t("marketplace.plan")}</p>
            <p className="mt-1 text-lg font-semibold">{profile.displayName}</p>
          </div>
          <div className="dash-card rounded-xl p-4">
            <p className="text-xs text-muted">{t("marketplace.maxTier")}</p>
            <p className="mt-1 text-lg font-semibold text-accent">{tier}</p>
          </div>
          <div className="dash-card rounded-xl p-4">
            <p className="text-xs text-muted">{t("marketplace.aiCopy")}</p>
            <p className="mt-1 text-lg font-semibold">
              {ent.marketplaceAi ? t("marketplace.included") : t("profiles.notIncluded")}
            </p>
          </div>
        </div>

        {showCertified ? (
          <div className="dash-card rounded-xl p-5">
            <span className="inline-flex items-center gap-1 rounded-md border border-violet-500/40 bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              {t("marketplace.certifiedBadge")}
            </span>
            <p className="mt-3 text-xl font-semibold">{listing.title}</p>
            <p className="text-2xl font-semibold text-accent">{listing.price}</p>
            <p className="mt-4 text-sm text-muted">{listing.description}</p>
            <p className="mt-3 text-xs text-muted">{t("marketplace.certifiedHint")}</p>
          </div>
        ) : ent.marketplaceMaxTrustTier === "verified" ? (
          <div className="dash-card rounded-xl border border-sky-500/30 p-5">
            <span className="inline-flex items-center gap-1 rounded-md border border-sky-500/40 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              CarCare Verified
            </span>
            <p className="mt-3 text-xl font-semibold">{listing.title}</p>
            <p className="text-muted">{listing.description}</p>
            <p className="mt-3 text-xs text-muted">{t("marketplace.verifiedHint")}</p>
          </div>
        ) : (
          <DemoLocked
            title={t("profiles.lockedMarketplaceTitle")}
            body={t("profiles.lockedMarketplaceBody")}
            requiredPlan="plus"
            planLabel={t("profiles.requiresPlus")}
          >
            <div className="dash-card rounded-xl border border-zinc-500/30 p-5">
              <span className="inline-flex rounded-md border border-zinc-500/40 bg-zinc-500/10 px-2.5 py-1 text-xs font-semibold text-zinc-400">
                {t("marketplace.basicBadge")}
              </span>
              <p className="mt-3 text-xl font-semibold">{listing.title}</p>
              <p className="text-muted">{listing.description}</p>
              <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
                {t("marketplace.basicHint")}
              </p>
            </div>
          </DemoLocked>
        )}
      </section>
    </div>
  );
}

function DemoPassport({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const locale = useLocale();
  const cars = visibleCars(profile);
  const [vehicleKey, setVehicleKey] = useState<"bmw" | "focus">("bmw");
  const selected = cars.find((c) => c.key === vehicleKey) ?? cars[0];
  const activeKey = selected?.key ?? "bmw";
  const token = activeKey === "bmw" ? "demo-bmw" : "demo-focus";
  const qrSrc = `/api/demo/passport-qr?locale=${locale}&token=${token}`;
  const passportPath = passportPublicPath(token, locale);
  const photoSrc = activeKey === "bmw" ? "/demo/bmw-520d.jpg" : "/demo/ford-focus.svg";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-semibold sm:text-2xl">{t("nav.passport")}</h1>
        <p className="mt-1 text-sm text-muted">{t("passport.subtitle")}</p>
      </header>

      <div className="flex flex-wrap gap-2">
        {cars.map(({ key, locked }) => {
          const label = t(`cars.${key}.name`);
          if (locked) {
            return (
              <span
                key={key}
                className="inline-flex cursor-not-allowed items-center rounded-lg border border-border/60 px-3 py-2 text-sm text-muted opacity-60"
              >
                {label}
              </span>
            );
          }
          return (
            <button
              key={key}
              type="button"
              onClick={() => setVehicleKey(key)}
              className={`inline-flex rounded-lg border px-3 py-2 text-sm font-medium transition ${
                activeKey === key
                  ? "border-accent bg-accent/15 text-foreground"
                  : "border-border text-muted hover:border-accent/40"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,11rem)_1fr] lg:gap-6">
        <div className="dash-card flex flex-col items-center rounded-xl p-4 sm:p-6">
          <OpenPassportLink
            token={token}
            newTab
            className="group flex flex-col items-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrSrc}
              alt={t("passport.scanHint")}
              width={160}
              height={160}
              className="w-full max-w-[10rem] rounded-lg border border-border bg-white p-2 transition group-hover:border-accent"
            />
            <p className="mt-3 text-center text-xs text-muted group-hover:text-accent">
              {t("passport.openPreview")}
            </p>
          </OpenPassportLink>
        </div>

        <div className="dash-card space-y-4 rounded-xl p-4 sm:p-5 text-sm">
          <div className="overflow-hidden rounded-lg border border-border/80">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photoSrc}
              alt={t(`cars.${activeKey}.name`)}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              CarCare Verified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent">
              <FileText className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
              {t("passport.enabled")}
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("passport.vehicle")}
            </p>
            <p className="mt-1 font-semibold">{t(`cars.${activeKey}.name`)}</p>
            <p className="text-muted">{t(`cars.${activeKey}.meta`)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("passport.publicUrl")}
            </p>
            <OpenPassportLink
              token={token}
              newTab
              className="mt-2 inline-flex text-sm font-semibold text-accent underline"
            >
              {t("passport.openPreview")}
            </OpenPassportLink>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("passport.includes")}
            </p>
            <ul className="mt-2 space-y-1.5 text-muted">
              <li className="flex items-start gap-2">
                <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                {t("passport.itemHistory")}
              </li>
              <li className="flex items-start gap-2">
                <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                {t("passport.itemDocs")}
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                {t("passport.itemScore")}
              </li>
              <li className="flex items-start gap-2">
                <Gauge className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
                {t("passport.itemRecommendation")}
              </li>
            </ul>
          </div>
          <p className="text-sm leading-relaxed text-muted">{t(`passport.preview.${activeKey}`)}</p>
          <OpenPassportLink
            token={token}
            newTab
            className="btn-primary inline-flex w-full justify-center sm:w-fit"
          >
            {t("passport.openPreview")}
          </OpenPassportLink>
        </div>
      </div>

      <section className="dash-card overflow-hidden rounded-xl">
        <div className="border-b border-border/70 px-4 py-3 sm:px-5">
          <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
            {t("passport.embeddedPreview")}
          </p>
        </div>
        <iframe
          title={t(`cars.${activeKey}.name`)}
          src={passportPath}
          className="h-[min(70vh,720px)] w-full border-0 bg-background"
          loading="lazy"
        />
      </section>

      <DemoTrustGuide sections={["compare", "verification"]} />
    </div>
  );
}

function DemoVin({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const [vin, setVin] = useState(DEMO_VIN);
  const [result, setResult] = useState<ReturnType<typeof mockVinDecode>>(null);
  const pdf = profile.entitlements!.pdfReports;

  function decode() {
    const decoded = mockVinDecode(vin);
    setResult(decoded);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.vin")}</h1>
        <p className="mt-1 text-sm text-muted">{t("vin.subtitle")}</p>
      </header>
      <div className="dash-card space-y-4 rounded-xl p-5">
        <input
          value={vin}
          onChange={(e) => setVin(e.target.value.toUpperCase().slice(0, 17))}
          className="w-full rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-sm"
        />
        <button type="button" onClick={decode} className="btn-primary w-fit">
          {t("vin.decode")}
        </button>
      </div>
      {result ? (
        <div className="dash-card rounded-xl p-5">
          <p className="font-semibold">{t("vin.reportTitle")}</p>
          <p className="mt-2 text-sm">{result.make} {result.model} · {result.year}</p>
          {pdf ? (
            <button type="button" className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm">
              <FileText className="h-4 w-4" aria-hidden />
              {t("vin.pdfPreview")}
            </button>
          ) : (
            <DemoLocked
              className="mt-4"
              title={t("profiles.lockedPdfTitle")}
              body={t("profiles.lockedPdfBody")}
              requiredPlan="plus"
              planLabel={t("profiles.requiresPlus")}
            />
          )}
        </div>
      ) : null}
    </div>
  );
}

function DemoBilling({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const ent = profile.entitlements!;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.billing")}</h1>
        <p className="mt-1 text-sm text-muted">{t("billing.subtitle")}</p>
      </header>
      <div className="dash-card rounded-xl p-5">
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">{t("billing.plan")}</p>
        <p className="mt-2 text-2xl font-semibold">{profile.displayName}</p>
        <p className="text-sm text-muted">
          {profile.priceEur === "0" ? t("profiles.freePrice") : `€${profile.priceEur}${t("billing.perMonth")}`}
        </p>
        <ul className="mt-6 space-y-2 text-sm">
          <li className="flex justify-between border-b border-border/50 py-2">
            <span className="text-muted">{t("billing.entitlements.vehicles")}</span>
            <span className="font-medium">{ent.maxVehicles}</span>
          </li>
          <li className="flex justify-between border-b border-border/50 py-2">
            <span className="text-muted">{t("billing.entitlements.ai")}</span>
            <span className="font-medium">{ent.aiMonthly}</span>
          </li>
          <li className="flex justify-between border-b border-border/50 py-2">
            <span className="text-muted">{t("billing.entitlements.pdf")}</span>
            <span className="font-medium">{ent.pdfReports ? t("billing.included") : t("profiles.notIncluded")}</span>
          </li>
          <li className="flex justify-between py-2">
            <span className="text-muted">{t("billing.entitlements.marketplace")}</span>
            <span className="font-medium">{marketplaceTierLabel(ent.marketplaceMaxTrustTier)}</span>
          </li>
        </ul>
        <Link href="/register" className="btn-primary mt-6 inline-flex">{t("createAccount")}</Link>
      </div>
    </div>
  );
}

function DemoProfile({
  t,
  profile,
  profiles,
  onProfileChange,
}: {
  t: DemoT;
  profile: DemoProfile;
  profiles: Record<DemoProfileId, DemoProfile>;
  onProfileChange: (id: DemoProfileId) => void;
}) {
  const ent = profile.entitlements!;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.profile")}</h1>
        <p className="mt-1 text-sm text-muted">{t("profile.subtitle")}</p>
      </header>

      <DemoProfilePicker
        value={profile.id}
        onChange={onProfileChange}
        profiles={profiles}
      />

      <div className="dash-card space-y-3 rounded-xl p-5 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">{t("profile.name")}</span>
          <span className="font-medium">{profile.userName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">{t("email")}</span>
          <span className="font-medium">{profile.email}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">{t("profile.plan")}</span>
          <span className="font-medium text-accent">{profile.displayName}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">{t("profile.storage")}</span>
          <span className="font-medium">
            {profile.storageUsedLabel} / {formatStorage(ent.storageBytes)}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">{t("profile.aiQuota")}</span>
          <span className="font-medium">{profile.aiUsed} / {ent.aiMonthly}</span>
        </div>
      </div>
    </div>
  );
}

function formatStorage(bytes: number): string {
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(0)} GB`;
  return `${Math.round(bytes / (1024 * 1024))} MB`;
}
