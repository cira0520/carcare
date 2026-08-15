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
import { DemoLocked } from "@/components/demo/DemoLocked";
import {
  DemoProfilePicker,
  DemoProfileSwitcher,
} from "@/components/demo/DemoProfilePicker";
import { AppNavChip } from "@/components/ui/AppNavChip";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { DemoAppBottomNav } from "@/components/demo/DemoAppBottomNav";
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
  Fuel,
  Store,
  QrCode,
  ScanSearch,
  FileText,
  ShieldCheck,
  Download,
  ArrowRight,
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
  const td = useTranslations("dashboard");
  const ta = useTranslations("app");
  const locale = useLocale();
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
              <DemoProfilePicker value={profileId} onChange={setProfileId} />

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
        onProfileChange={switchProfile}
        onExit={() => setEntered(false)}
      />
    );
  }

  return (
    <div className="relative min-h-screen app-shell-bg text-foreground">
      <div className="border-b border-accent/30 bg-accent/15 px-5 py-2.5 text-center text-sm md:px-8">
        <span className="inline-flex items-center gap-2 font-medium text-accent">
          <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white uppercase">
            Demo
          </span>
          {t("bannerTitle")}
        </span>
        <span className="mx-2 text-muted">·</span>
        <span className="text-muted">
          {t("profiles.viewingAs", { plan: profile.displayName })}
        </span>
        <p className="mt-1 text-xs text-muted">{t("bannerBody")}</p>
      </div>

      <header className="sticky top-0 z-40 glass-nav">
        <div className="mx-auto max-w-[var(--content-max)] px-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <BrandLogo variant="header" tone="onDark" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent">
                {profile.displayName}
              </span>
              <DemoProfileSwitcher value={profileId} onChange={switchProfile} />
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
          <nav
            className="app-nav-scroll hidden gap-1.5 overflow-x-auto border-t border-border/50 py-2.5 md:flex lg:gap-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={t("navLabel")}
          >
            {NAV.map(({ key, Icon }) => (
              <AppNavChip
                key={key}
                label={t(`nav.${key}`)}
                active={tab === key}
                Icon={Icon}
                onClick={() => setTab(key)}
              />
            ))}
          </nav>
        </div>
      </header>

      <main className="app-shell-main mx-auto max-w-[var(--content-max)] px-5 py-8 pb-24 md:px-8 md:py-10 md:pb-10">
        {tab === "dashboard" ? (
          <DemoDashboard
            t={t}
            td={td}
            locale={locale}
            profile={profile}
            onOpenVehicles={() => setTab("vehicles")}
            onOpenReminders={() => setTab("reminders")}
          />
        ) : null}
        {tab === "vehicles" ? <DemoVehicles t={t} td={td} locale={locale} profile={profile} /> : null}
        {tab === "expenses" ? <DemoExpenses t={t} /> : null}
        {tab === "fuel" ? <DemoFuel t={t} /> : null}
        {tab === "reminders" ? <DemoReminders t={t} profile={profile} /> : null}
        {tab === "assistant" ? <DemoAssistant t={t} profile={profile} /> : null}
        {tab === "marketplace" ? <DemoMarketplace t={t} profile={profile} /> : null}
        {tab === "passport" ? <DemoPassport t={t} /> : null}
        {tab === "vin" ? <DemoVin t={t} profile={profile} /> : null}
        {tab === "billing" ? <DemoBilling t={t} profile={profile} /> : null}
        {tab === "profile" ? (
          <DemoProfile t={t} profile={profile} onProfileChange={switchProfile} />
        ) : null}
      </main>

      <DemoAppBottomNav
        active={tab}
        onSelect={(key) => setTab(key)}
        ariaLabel={t("navLabel")}
        labels={{
          dashboard: ta("navHome"),
          vehicles: ta("navGarage"),
          assistant: ta("navAi"),
          passport: ta("navReports"),
          profile: ta("navMore"),
        }}
      />
    </div>
  );
}

type DemoT = {
  (key: string): string;
  (key: string, values: Record<string, string | number>): string;
};

const ALL_CARS = [
  {
    key: "bmw" as const,
    vin: DEMO_VIN,
    year: 2019,
    km: 124_500,
    health: 86,
    integrity: 78,
    status: "good" as const,
    statusTone: "success" as BadgeTone,
  },
  {
    key: "focus" as const,
    vin: null as string | null,
    year: 2018,
    km: 61_700,
    health: 64,
    integrity: 55,
    status: "due_soon" as const,
    statusTone: "warning" as BadgeTone,
  },
];

function visibleCars(profile: DemoProfile) {
  return ALL_CARS.map((car, index) => ({
    ...car,
    locked: index >= profile.vehicleSlotsShown,
  }));
}

type Td = {
  (key: string): string;
  (key: string, values: Record<string, string | number>): string;
};

function DemoDashboard({
  t,
  td,
  locale,
  profile,
  onOpenVehicles,
  onOpenReminders,
}: {
  t: DemoT;
  td: Td;
  locale: string;
  profile: DemoProfile;
  onOpenVehicles: () => void;
  onOpenReminders: () => void;
}) {
  const ent = profile.entitlements!;
  const cars = visibleCars(profile);
  const dueCount = cars.filter((c) => !c.locked && c.status !== "good").length;
  const metrics = useMemo(
    () => [
      {
        label: td("metrics.vehicles"),
        value: `${Math.min(profile.vehicleSlotsShown, ALL_CARS.length)}`,
        Icon: Car,
      },
      {
        label: td("metrics.mileage"),
        value:
          profile.id === "free"
            ? "124,500 km"
            : "186,200 km",
        Icon: Gauge,
      },
      {
        label: td("metrics.costs"),
        value: profile.id === "free" ? "€746" : "€2,140",
        Icon: Wallet,
      },
      {
        label: td("metrics.attention"),
        value: String(Math.max(dueCount, 1)),
        Icon: TriangleAlert,
      },
    ],
    [td, profile, ent.maxVehicles, dueCount],
  );

  const attentionCar = cars.find((c) => !c.locked && c.status === "due_soon");

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-accent uppercase">
            {td("eyebrow")}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {t("dash.greeting")}
          </h1>
          <p className="mt-2 max-w-lg text-sm text-muted md:text-base">
            {t(`profiles.${profile.id}.dashboard`)}
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            {t("profiles.viewingAs", { plan: profile.displayName })}
          </p>
        </div>
        <button type="button" onClick={onOpenVehicles} className="btn-primary">
          {td("viewAll")}
        </button>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(({ label, value, Icon }) => (
          <div key={label} className="dash-card rounded-2xl p-4 md:p-5">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-surface-elevated text-accent">
                <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] tracking-[0.14em] text-muted uppercase">
                  {label}
                </p>
                <p className="mt-1 truncate font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
                  {value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </section>

      {attentionCar ? (
        <section className="relative overflow-hidden rounded-2xl border border-accent/25 bg-accent/5 p-5 md:p-6">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
            {td("nextAction.title")}
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
            {td("nextAction.dueTitle", {
              vehicle: t(`cars.${attentionCar.key}.name`),
            })}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            {td("nextAction.reasonKm", { km: "1,800" })}
          </p>
          <button
            type="button"
            onClick={onOpenReminders}
            className="btn-primary mt-5 inline-flex !py-2.5"
          >
            {td("nextAction.cta")}
            <ArrowRight className="ml-1.5 h-4 w-4" strokeWidth={2} aria-hidden />
          </button>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
                {td("fleetTitle")}
              </h2>
              <p className="mt-1 text-sm text-muted">{td("fleetSubtitle")}</p>
            </div>
            <button
              type="button"
              onClick={onOpenVehicles}
              className="text-sm font-medium text-accent hover:text-accent-strong"
            >
              {td("viewAll")}
            </button>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {cars.map((car) => {
              const card = (
                <DemoVehicleCard
                  name={t(`cars.${car.key}.name`)}
                  year={car.year}
                  km={car.km}
                  locale={locale}
                  statusLabel={td(`status.${car.status}`)}
                  statusTone={car.statusTone}
                  healthScore={car.health}
                  integrityScore={car.integrity}
                  healthLabel={td("scores.health")}
                  integrityLabel={td("scores.integrity")}
                  viewLabel={td("viewVehicle")}
                  onOpen={onOpenVehicles}
                />
              );

              if (car.locked) {
                return (
                  <li key={car.key}>
                    <DemoLocked
                      title={t("profiles.lockedVehicleTitle")}
                      body={t("profiles.lockedVehicleBody", {
                        plan: getDemoProfile("plus").displayName,
                      })}
                      requiredPlan="plus"
                      planLabel={t("profiles.requiresPlus")}
                    >
                      {card}
                    </DemoLocked>
                  </li>
                );
              }

              return <li key={car.key}>{card}</li>;
            })}
          </ul>
        </section>

        <section className="dash-card rounded-2xl p-5 md:p-6">
          <h2 className="font-[family-name:var(--font-display)] text-base font-semibold tracking-tight text-foreground md:text-lg">
            {td("attention.title")}
          </h2>
          {attentionCar ? (
            <ul className="mt-4 space-y-2">
              <li>
                <button
                  type="button"
                  onClick={onOpenReminders}
                  className="flex w-full items-start gap-3 rounded-xl border border-border/50 bg-background/40 px-3 py-3 text-left transition-colors hover:border-accent/35 hover:bg-surface-elevated"
                >
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-surface text-foreground">
                    <TriangleAlert className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {t(`cars.${attentionCar.key}.name`)}
                      </p>
                      <Badge tone="warning">{td("status.due_soon")}</Badge>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted">
                      {td("attention.dueSoonDesc")}
                    </p>
                  </div>
                </button>
              </li>
            </ul>
          ) : (
            <p className="mt-3 text-sm text-muted">{td("attention.empty")}</p>
          )}
        </section>
      </div>
    </div>
  );
}

function DemoVehicleCard({
  name,
  year,
  km,
  locale,
  statusLabel,
  statusTone,
  healthScore,
  integrityScore,
  healthLabel,
  integrityLabel,
  viewLabel,
  onOpen,
}: {
  name: string;
  year: number;
  km: number;
  locale: string;
  statusLabel: string;
  statusTone: BadgeTone;
  healthScore: number;
  integrityScore: number;
  healthLabel: string;
  integrityLabel: string;
  viewLabel: string;
  onOpen: () => void;
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

  return (
    <button
      type="button"
      onClick={onOpen}
      className="hover-glow group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface text-left shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-premium)] hover:border-accent/35"
    >
      <div className="aspect-[16/10] bg-background">
        <div className="flex h-full items-center justify-center bg-[linear-gradient(145deg,#1a2436_0%,#0e1420_100%)] text-sm text-muted">
          <span className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-muted/40">
            {initials}
          </span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-foreground">
              {name}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              {year} · {km.toLocaleString(locale)} km
            </p>
          </div>
          <Badge tone={statusTone}>{statusLabel}</Badge>
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
          <div>
            <p className="text-[10px] tracking-[0.14em] text-muted uppercase">
              {healthLabel}
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-semibold tabular-nums text-foreground">
              {healthScore}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.14em] text-muted uppercase">
              {integrityLabel}
            </p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-semibold tabular-nums text-foreground">
              {integrityScore}
            </p>
          </div>
        </div>
        <p className="text-sm font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100">
          {viewLabel} →
        </p>
      </div>
    </button>
  );
}

function DemoVehicles({
  t,
  td,
  locale,
  profile,
}: {
  t: DemoT;
  td: Td;
  locale: string;
  profile: DemoProfile;
}) {
  const pdf = profile.entitlements!.pdfReports;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
          {t("nav.vehicles")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("vehicles.subtitle")}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {visibleCars(profile).map((car) => {
          const inner = (
            <div className="space-y-3">
              <DemoVehicleCard
                name={t(`cars.${car.key}.name`)}
                year={car.year}
                km={car.km}
                locale={locale}
                statusLabel={td(`status.${car.status}`)}
                statusTone={car.statusTone}
                healthScore={car.health}
                integrityScore={car.integrity}
                healthLabel={td("scores.health")}
                integrityLabel={td("scores.integrity")}
                viewLabel={td("viewVehicle")}
                onOpen={() => undefined}
              />
              {pdf ? (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden />
                  {t("vehicles.pdfDownload")}
                </button>
              ) : (
                <DemoLocked
                  title={t("profiles.lockedPdfTitle")}
                  body={t("profiles.lockedPdfBody")}
                  requiredPlan="plus"
                  planLabel={t("profiles.requiresPlus")}
                />
              )}
            </div>
          );

          if (car.locked) {
            return (
              <li key={car.key}>
                <DemoLocked
                  title={t("profiles.lockedVehicleTitle")}
                  body={t("profiles.lockedVehicleBody", {
                    plan: getDemoProfile("plus").displayName,
                  })}
                  requiredPlan="plus"
                  planLabel={t("profiles.requiresPlus")}
                />
              </li>
            );
          }

          return <li key={car.key}>{inner}</li>;
        })}
      </ul>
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
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.marketplace")}</h1>
        <p className="mt-1 text-sm text-muted">{t(`profiles.${profile.id}.marketplace`)}</p>
      </header>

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
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
            {t("marketplace.certifiedBadge")}
          </span>
          <p className="mt-3 text-xl font-semibold">{listing.title}</p>
          <p className="text-2xl font-semibold text-accent">{listing.price}</p>
          <p className="mt-4 text-sm text-muted">{listing.description}</p>
        </div>
      ) : (
        <DemoLocked
          title={t("profiles.lockedMarketplaceTitle")}
          body={t("profiles.lockedMarketplaceBody")}
          requiredPlan={ent.marketplaceMaxTrustTier === "basic" ? "plus" : "pro"}
          planLabel={
            ent.marketplaceMaxTrustTier === "basic"
              ? t("profiles.requiresPlus")
              : t("profiles.requiresPro")
          }
        >
          <div className="dash-card rounded-xl p-5">
            <p className="text-xl font-semibold">{listing.title}</p>
            <p className="text-muted">{listing.description}</p>
          </div>
        </DemoLocked>
      )}
    </div>
  );
}

function DemoPassport({ t }: { t: DemoT }) {
  const locale = useLocale();
  const token = "demo-bmw";
  const publicPath = `/p/${token}`;
  const qrSrc = `/api/demo/passport-qr?locale=${locale}&token=${token}`;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.passport")}</h1>
        <p className="mt-1 text-sm text-muted">{t("passport.subtitle")}</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="dash-card flex flex-col items-center rounded-xl p-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrSrc}
            alt={t("passport.scanHint")}
            width={160}
            height={160}
            className="rounded-lg border border-border bg-white p-2"
          />
          <p className="mt-3 text-center text-xs text-muted">{t("passport.scanHint")}</p>
        </div>
        <div className="dash-card space-y-4 rounded-xl p-5 text-sm">
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("passport.vehicle")}
            </p>
            <p className="mt-1 font-semibold">{t("cars.bmw.name")}</p>
            <p className="text-muted">{t("cars.bmw.meta")}</p>
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("passport.publicUrl")}
            </p>
            <p className="mt-1 break-all font-mono text-accent">
              /{locale}/p/{token}
            </p>
          </div>
          <span className="inline-flex rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent">
            {t("passport.enabled")}
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">
              {t("passport.includes")}
            </p>
            <ul className="mt-2 space-y-1 text-muted">
              <li>{t("passport.itemHistory")}</li>
              <li>{t("passport.itemDocs")}</li>
              <li>{t("passport.itemScore")}</li>
            </ul>
          </div>
          <Link
            href={publicPath}
            target="_blank"
            rel="noreferrer"
            className="btn-primary inline-flex w-fit"
          >
            {t("passport.openPreview")}
          </Link>
        </div>
      </div>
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
  onProfileChange,
}: {
  t: DemoT;
  profile: DemoProfile;
  onProfileChange: (id: DemoProfileId) => void;
}) {
  const ent = profile.entitlements!;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">{t("nav.profile")}</h1>
        <p className="mt-1 text-sm text-muted">{t("profile.subtitle")}</p>
      </header>

      <DemoProfilePicker value={profile.id} onChange={onProfileChange} />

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
