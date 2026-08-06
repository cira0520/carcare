"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import type { DemoProfile, DemoProfileId } from "@/components/demo/demoProfiles";
import {
  DemoProfileSwitcher,
} from "@/components/demo/DemoProfilePicker";
import {
  LayoutDashboard,
  Users,
  Car,
  ClipboardList,
  BarChart3,
  Sparkles,
  UserCog,
  CreditCard,
  LogOut,
  Wrench,
  type LucideIcon,
} from "lucide-react";

type BusinessTab =
  | "dashboard"
  | "customers"
  | "vehicles"
  | "workOrders"
  | "stats"
  | "ai"
  | "team"
  | "billing";

const NAV: { key: BusinessTab; Icon: LucideIcon }[] = [
  { key: "dashboard", Icon: LayoutDashboard },
  { key: "customers", Icon: Users },
  { key: "vehicles", Icon: Car },
  { key: "workOrders", Icon: ClipboardList },
  { key: "stats", Icon: BarChart3 },
  { key: "ai", Icon: Sparkles },
  { key: "team", Icon: UserCog },
  { key: "billing", Icon: CreditCard },
];

type Props = {
  profile: DemoProfile;
  onProfileChange: (id: DemoProfileId) => void;
  onExit: () => void;
};

export function DemoBusinessExperience({
  profile,
  onProfileChange,
  onExit,
}: Props) {
  const t = useTranslations("demo");
  const [tab, setTab] = useState<BusinessTab>("dashboard");

  return (
    <div className="relative min-h-screen app-shell-bg text-foreground">
      <div className="border-b border-accent/30 bg-accent/15 px-5 py-2.5 text-center text-sm md:px-8">
        <span className="font-medium text-accent">{t("bannerTitle")}</span>
        <span className="mx-2 text-muted">·</span>
        <span className="text-muted">{t("business.banner")}</span>
      </div>

      <header className="sticky top-0 z-40 glass-nav">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <div className="flex items-center gap-3">
              <BrandLogo variant="header" tone="onDark" />
              <div className="hidden sm:block">
                <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
                  {t("business.badge")}
                </p>
                <p className="text-sm font-medium">{profile.workshopName}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <DemoProfileSwitcher
                value={profile.id}
                onChange={onProfileChange}
              />
              <button
                type="button"
                onClick={onExit}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/50 px-3 text-sm font-medium"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                <span className="hidden sm:inline">{t("exit")}</span>
              </button>
            </div>
          </div>
          <nav className="app-nav-scroll flex gap-1.5 overflow-x-auto border-t border-border/50 py-2.5 lg:gap-1">
            {NAV.map(({ key, Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`nav-chip inline-flex shrink-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-center text-sm font-medium min-w-[3.75rem] touch-manipulation lg:flex-row lg:gap-2 lg:rounded-lg lg:px-3 lg:text-left ${
                    active ? "bg-accent/12 text-foreground" : "text-muted"
                  }`}
                >
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl lg:h-7 lg:w-7 lg:rounded-md ${active ? "bg-accent text-white" : "bg-background"}`}>
                    <Icon className="h-4 w-4 lg:h-3.5 lg:w-3.5" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="max-w-[4.5rem] truncate text-[10px] leading-tight lg:max-w-none lg:text-sm">
                    {t(`business.nav.${key}`)}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        {tab === "dashboard" ? (
          <BusinessDashboard t={t} profile={profile} />
        ) : null}
        {tab === "customers" ? <BusinessList t={t} kind="customers" /> : null}
        {tab === "vehicles" ? <BusinessList t={t} kind="vehicles" /> : null}
        {tab === "workOrders" ? <BusinessList t={t} kind="workOrders" /> : null}
        {tab === "stats" ? <BusinessStats t={t} /> : null}
        {tab === "ai" ? <BusinessAi t={t} profile={profile} /> : null}
        {tab === "team" ? <BusinessTeam t={t} profile={profile} /> : null}
        {tab === "billing" ? <BusinessBilling t={t} profile={profile} /> : null}
      </main>
    </div>
  );
}

type DemoT = (key: string, values?: Record<string, string | number>) => string;

function BusinessDashboard({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  const metrics = [
    { label: t("business.metrics.customers"), value: "128" },
    { label: t("business.metrics.vehicles"), value: "214" },
    { label: t("business.metrics.openOrders"), value: "9" },
    { label: t("business.metrics.revenue"), value: "€12,480" },
  ];

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-2xl bg-steel text-hero-ink shadow-[var(--shadow-soft)]">
        <div className="absolute inset-0 mesh-bg-dark opacity-90" aria-hidden />
        <div className="relative px-6 py-8 md:px-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-accent uppercase">
            {profile.workshopPlanLabel}
          </p>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">
            {profile.workshopName}
          </h1>
          <p className="mt-2 max-w-lg text-hero-ink/70">{t("business.dashboardSubtitle")}</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.label} className="rounded-xl border border-white/10 bg-white/5 p-4">
                <p className="text-xs text-hero-ink/55 uppercase tracking-wide">{m.label}</p>
                <p className="mt-2 text-2xl font-semibold">{m.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold">{t("business.recentOrders")}</h2>
        <ul className="mt-4 divide-y divide-border dash-card rounded-xl">
          {[
            { id: "WO-1042", vehicle: "BMW 520d", service: "Oil + filters", status: t("business.statusInProgress") },
            { id: "WO-1041", vehicle: "Audi A4", service: "Brake pads", status: t("business.statusWaiting") },
            { id: "WO-1040", vehicle: "VW Golf", service: "Inspection", status: t("business.statusDone") },
          ].map((row) => (
            <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-sm">
              <div>
                <p className="font-medium">{row.id} · {row.vehicle}</p>
                <p className="text-muted">{row.service}</p>
              </div>
              <span className="rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent">
                {row.status}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function BusinessList({ t, kind }: { t: DemoT; kind: "customers" | "vehicles" | "workOrders" }) {
  const rows =
    kind === "customers"
      ? ["Marko Petrović", "Ana Jović", "Fleet Rent d.o.o."]
      : kind === "vehicles"
        ? ["BMW 520d · WBAD…001", "Ford Focus · WF0D…001", "Škoda Octavia · TMB…442"]
        : ["WO-1042 · Oil service", "WO-1041 · Brakes", "WO-1039 · AC refill"];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{t(`business.nav.${kind === "workOrders" ? "workOrders" : kind}`)}</h1>
      <ul className="divide-y divide-border dash-card rounded-xl">
        {rows.map((row) => (
          <li key={row} className="flex items-center gap-3 px-4 py-3.5 text-sm">
            <Wrench className="h-4 w-4 text-accent" aria-hidden />
            {row}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BusinessStats({ t }: { t: DemoT }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{t("business.nav.stats")}</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="dash-card rounded-xl p-5">
          <p className="text-sm text-muted">{t("business.stats.revenue")}</p>
          <p className="mt-2 text-3xl font-semibold">€12,480</p>
        </div>
        <div className="dash-card rounded-xl p-5">
          <p className="text-sm text-muted">{t("business.stats.completed")}</p>
          <p className="mt-2 text-3xl font-semibold">47</p>
        </div>
      </div>
    </div>
  );
}

function BusinessAi({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{t("business.nav.ai")}</h1>
      <div className="dash-card space-y-3 rounded-xl p-5 text-sm">
        <p className="text-muted">{t("business.aiSubtitle")}</p>
        <p className="text-accent">
          {t("assistant.quota", {
            used: profile.aiUsed,
            limit: profile.aiMonthlyWorkshop ?? 5000,
          })}
        </p>
        <div className="rounded-xl bg-accent/10 px-4 py-3">
          {t("business.aiSample")}
        </div>
      </div>
    </div>
  );
}

function BusinessTeam({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{t("business.nav.team")}</h1>
      <ul className="divide-y divide-border dash-card rounded-xl text-sm">
        {["Owner · Admin", "Mechanic · 2 seats", "Reception · 1 seat"].map((row) => (
          <li key={row} className="px-4 py-3.5">{row}</li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        {t("business.teamSeats", {
          max: profile.maxUsers == null ? t("business.unlimited") : String(profile.maxUsers),
        })}
      </p>
    </div>
  );
}

function BusinessBilling({ t, profile }: { t: DemoT; profile: DemoProfile }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{t("business.nav.billing")}</h1>
      <div className="dash-card rounded-xl p-5">
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">{t("billing.plan")}</p>
        <p className="mt-2 text-2xl font-semibold">{profile.displayName}</p>
        <p className="text-sm text-muted">€{profile.priceEur}{t("billing.perMonth")}</p>
        <ul className="mt-4 space-y-2 text-sm text-muted">
          <li>· {t("business.features.multiBranch")}</li>
          <li>· {t("business.features.api")}</li>
          <li>· {t("business.features.advancedStats")}</li>
          <li>· {t("business.features.photos")}</li>
        </ul>
        <Link href="/register?type=workshop" className="btn-primary mt-6 inline-flex">
          {t("createAccount")}
        </Link>
      </div>
    </div>
  );
}
