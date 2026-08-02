"use client";

import { useMemo, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { DrawChart } from "@/components/ui/DrawChart";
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
  type LucideIcon,
} from "lucide-react";

type DemoTab =
  | "dashboard"
  | "vehicles"
  | "expenses"
  | "reminders"
  | "assistant"
  | "billing"
  | "profile";

const NAV: { key: DemoTab; Icon: LucideIcon }[] = [
  { key: "dashboard", Icon: LayoutDashboard },
  { key: "vehicles", Icon: Car },
  { key: "expenses", Icon: Wallet },
  { key: "reminders", Icon: Bell },
  { key: "assistant", Icon: Sparkles },
  { key: "billing", Icon: CreditCard },
  { key: "profile", Icon: User },
];

export function DemoExperience() {
  const t = useTranslations("demo");
  const [entered, setEntered] = useState(false);
  const [pending, startTransition] = useTransition();
  const [tab, setTab] = useState<DemoTab>("dashboard");
  const [email, setEmail] = useState("demo@carcaredigital.com");
  const [password, setPassword] = useState("demo1234");

  function enterDemo(e: React.FormEvent) {
    e.preventDefault();
    startTransition(() => {
      setEntered(true);
      setTab("dashboard");
    });
  }

  if (!entered) {
    return (
      <div className="relative min-h-screen overflow-hidden app-shell-bg text-foreground">
        <div
          className="absolute -right-20 top-10 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-[90px]"
          aria-hidden
        />
        <div
          className="absolute -left-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-[80px]"
          aria-hidden
        />

        <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
          <div className="mb-8 flex justify-center">
            <BrandLogo variant="header" tone="onDark" />
          </div>

          <div className="glass rounded-2xl p-6 shadow-[var(--shadow-soft)] md:p-8">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
              {t("badge")}
            </p>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
              {t("loginTitle")}
            </h1>
            <p className="mt-2 text-sm text-muted">{t("loginSubtitle")}</p>

            <form onSubmit={enterDemo} className="mt-6 flex flex-col gap-4">
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-foreground">{t("email")}</span>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  autoComplete="username"
                  className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-sm">
                <span className="font-medium text-foreground">
                  {t("password")}
                </span>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type="password"
                  autoComplete="current-password"
                  className="rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-accent"
                />
              </label>

              <p className="rounded-lg border border-accent/25 bg-accent/10 px-3 py-2 text-xs text-foreground/90">
                {t("hint")}
              </p>

              <button
                type="submit"
                disabled={pending}
                className="btn-primary mt-1 w-full"
              >
                {pending ? t("entering") : t("enter")}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-muted">
              {t("wantReal")}{" "}
              <Link
                href="/register"
                className="font-medium text-accent hover:underline"
              >
                {t("createAccount")}
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs text-muted">
            <Link href="/" className="hover:text-accent">
              ← {t("backHome")}
            </Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen app-shell-bg text-foreground">
      <div
        className="pointer-events-none absolute -right-16 top-0 -z-10 h-72 w-72 rounded-full bg-accent/15 blur-[90px]"
        aria-hidden
      />

      <div className="border-b border-accent/30 bg-accent/15 px-5 py-2.5 text-center text-sm text-foreground md:px-8">
        <span className="font-medium text-accent">{t("bannerTitle")}</span>
        <span className="mx-2 text-muted">·</span>
        <span className="text-muted">{t("bannerBody")}</span>{" "}
        <Link href="/register" className="font-semibold text-accent hover:underline">
          {t("createAccount")}
        </Link>
      </div>

      <header className="sticky top-0 z-40 glass-nav">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="flex items-center justify-between gap-4 py-3.5">
            <BrandLogo variant="header" tone="onDark" />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEntered(false)}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border/80 bg-background/50 px-3 text-sm font-medium text-foreground transition-colors hover:border-accent/40 hover:text-accent"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                <span className="hidden sm:inline">{t("exit")}</span>
              </button>
            </div>
          </div>
          <nav
            className="flex gap-1 overflow-x-auto border-t border-border/50 py-2.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label={t("navLabel")}
          >
            {NAV.map(({ key, Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`group relative inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    active
                      ? "bg-accent/12 text-foreground"
                      : "text-muted hover:bg-background/80 hover:text-foreground"
                  }`}
                >
                  <span
                    className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                      active
                        ? "bg-accent text-white shadow-[0_8px_18px_-10px_color-mix(in_oklab,var(--accent)_90%,black)]"
                        : "bg-background text-muted group-hover:text-accent"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                  </span>
                  <span>{t(`nav.${key}`)}</span>
                  {active ? (
                    <span
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent"
                      aria-hidden
                    />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 md:px-8">
        {tab === "dashboard" ? <DemoDashboard t={t} /> : null}
        {tab === "vehicles" ? <DemoVehicles t={t} /> : null}
        {tab === "expenses" ? <DemoExpenses t={t} /> : null}
        {tab === "reminders" ? <DemoReminders t={t} /> : null}
        {tab === "assistant" ? <DemoAssistant t={t} /> : null}
        {tab === "billing" ? <DemoBilling t={t} /> : null}
        {tab === "profile" ? <DemoProfile t={t} /> : null}
      </main>
    </div>
  );
}

type DemoT = {
  (key: string): string;
};

function DemoDashboard({ t }: { t: DemoT }) {
  const metrics = useMemo(
    () => [
      { label: t("dash.metricVehicles"), value: "2", Icon: Car },
      { label: t("dash.metricKm"), value: "186,200 km", Icon: Gauge },
      { label: t("dash.metricCosts"), value: "€2,140", Icon: Wallet },
      { label: t("dash.metricDue"), value: "1", Icon: TriangleAlert },
    ],
    [t],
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
          <p className="mt-2 max-w-lg text-hero-ink/70">{t("dash.subtitle")}</p>

          <div className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map(({ label, value, Icon }) => (
              <div key={label} className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-accent">
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                </span>
                <div>
                  <p className="text-xs tracking-[0.14em] text-hero-ink/55 uppercase">
                    {label}
                  </p>
                  <p className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
          {t("dash.fleet")}
        </h2>
        <ul className="mt-4 space-y-4">
          {[
            {
              name: t("cars.bmw.name"),
              meta: t("cars.bmw.meta"),
              status: t("cars.bmw.status"),
              service: t("cars.bmw.service"),
            },
            {
              name: t("cars.focus.name"),
              meta: t("cars.focus.meta"),
              status: t("cars.focus.status"),
              service: t("cars.focus.service"),
            },
          ].map((car) => (
            <li key={car.name} className="hover-glow dash-card overflow-hidden rounded-xl">
              <div className="grid lg:grid-cols-[11rem_1fr]">
                <div className="flex min-h-[8rem] items-center justify-center bg-[linear-gradient(135deg,#1e3a5f_0%,#0f172a_100%)] text-sm text-hero-ink/50">
                  <Car className="h-10 w-10 text-accent/70" strokeWidth={1.5} />
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
                        {car.name}
                      </p>
                      <p className="mt-1 text-sm text-muted">{car.meta}</p>
                    </div>
                    <span className="rounded-md bg-accent/15 px-2 py-1 text-xs font-semibold text-accent">
                      {car.status}
                    </span>
                  </div>
                  <p className="mt-4 text-sm text-muted">
                    <span className="text-foreground/80">{t("dash.lastService")}:</span>{" "}
                    {car.service}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function DemoVehicles({ t }: { t: DemoT }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {t("nav.vehicles")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("vehicles.subtitle")}</p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {[t("cars.bmw.name"), t("cars.focus.name")].map((name, i) => (
          <li key={name} className="hover-glow dash-card rounded-xl p-5">
            <p className="font-[family-name:var(--font-display)] text-lg font-semibold">
              {name}
            </p>
            <p className="mt-1 text-sm text-muted">
              {i === 0 ? t("cars.bmw.meta") : t("cars.focus.meta")}
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent">
              <Wrench className="h-4 w-4" strokeWidth={1.75} />
              {i === 0 ? t("cars.bmw.service") : t("cars.focus.service")}
            </p>
          </li>
        ))}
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
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {t("nav.expenses")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("expenses.subtitle")}</p>
      </header>
      <div className="dash-card rounded-xl p-5">
        <p className="text-sm text-muted">{t("expenses.trend")}</p>
        <div className="mt-4 h-36">
          <DrawChart />
        </div>
      </div>
      <ul className="divide-y divide-border overflow-hidden dash-card rounded-xl">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm"
          >
            <div>
              <p className="font-medium text-foreground">{row.label}</p>
              <p className="text-xs text-muted">{row.date}</p>
            </div>
            <p className="font-semibold tabular-nums">{row.amount}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoReminders({ t }: { t: DemoT }) {
  const items = [
    { title: t("reminders.items.oil"), when: t("reminders.items.oilWhen"), tone: "due" },
    {
      title: t("reminders.items.reg"),
      when: t("reminders.items.regWhen"),
      tone: "ok",
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {t("nav.reminders")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("reminders.subtitle")}</p>
      </header>
      <ul className="divide-y divide-border overflow-hidden dash-card rounded-xl">
        {items.map((item) => (
          <li key={item.title} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div>
              <p className="text-sm font-medium">{item.title}</p>
              <p className="text-xs text-muted">{item.when}</p>
            </div>
            <span
              className={`rounded-md px-2 py-1 text-xs font-semibold ${
                item.tone === "due"
                  ? "bg-amber-500/15 text-amber-300"
                  : "bg-accent/15 text-accent"
              }`}
            >
              {item.tone === "due" ? t("reminders.dueSoon") : t("reminders.scheduled")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DemoAssistant({ t }: { t: DemoT }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {t("nav.assistant")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("assistant.subtitle")}</p>
      </header>
      <div className="dash-card space-y-4 rounded-xl p-5">
        <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-accent/15 px-4 py-3 text-sm">
          {t("assistant.user")}
        </div>
        <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md border border-border/80 bg-background/70 px-4 py-3 text-sm text-muted">
          {t("assistant.reply")}
        </div>
        <div className="flex gap-2 border-t border-border/60 pt-4">
          <input
            disabled
            placeholder={t("assistant.placeholder")}
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2.5 text-sm opacity-70"
          />
          <button type="button" disabled className="btn-primary opacity-70">
            {t("assistant.send")}
          </button>
        </div>
        <p className="text-xs text-muted">{t("assistant.locked")}</p>
      </div>
    </div>
  );
}

function DemoBilling({ t }: { t: DemoT }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {t("nav.billing")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("billing.subtitle")}</p>
      </header>
      <div className="dash-card rounded-xl p-5">
        <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
          {t("billing.plan")}
        </p>
        <p className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold">
          Premium
        </p>
        <p className="mt-1 text-sm text-muted">€2.99{t("billing.perMonth")}</p>
        <Link href="/register" className="btn-primary mt-6 inline-flex">
          {t("createAccount")}
        </Link>
      </div>
    </div>
  );
}

function DemoProfile({ t }: { t: DemoT }) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight">
          {t("nav.profile")}
        </h1>
        <p className="mt-1 text-sm text-muted">{t("profile.subtitle")}</p>
      </header>
      <div className="dash-card space-y-3 rounded-xl p-5 text-sm">
        <div className="flex justify-between gap-3">
          <span className="text-muted">{t("profile.name")}</span>
          <span className="font-medium">Nikola Demo</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted">{t("email")}</span>
          <span className="font-medium">demo@carcaredigital.com</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-muted">{t("profile.plan")}</span>
          <span className="font-medium">Premium</span>
        </div>
      </div>
    </div>
  );
}
