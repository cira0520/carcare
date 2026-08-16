"use client";

import {
  LayoutDashboard,
  Car,
  Wallet,
  Bell,
  Sparkles,
  CreditCard,
  User,
  Gauge,
  TriangleAlert,
} from "lucide-react";
import { CountUp } from "@/components/ui/CountUp";
import { DrawChart } from "@/components/ui/DrawChart";

type HeroDashboardProps = {
  labels: {
    brand: string;
    overview: string;
    vehicles: string;
    expenses: string;
    reminders: string;
    assistant: string;
    billing: string;
    profile: string;
    greeting: string;
    subtitle: string;
    metricVehicles: string;
    metricKm: string;
    metricCosts: string;
    metricDue: string;
    fleet: string;
    carName: string;
    carMeta: string;
    status: string;
    lastService: string;
    lastServiceValue: string;
    aiTitle: string;
    aiHint: string;
    costsTrend: string;
    sampleBadge?: string;
  };
};

const NAV = [
  { key: "overview", Icon: LayoutDashboard },
  { key: "vehicles", Icon: Car },
  { key: "expenses", Icon: Wallet },
  { key: "reminders", Icon: Bell },
  { key: "assistant", Icon: Sparkles },
  { key: "billing", Icon: CreditCard },
  { key: "profile", Icon: User },
] as const;

export function HeroDashboard({ labels }: HeroDashboardProps) {
  return (
    <div
      className="dash-card hover-glow relative w-full overflow-hidden rounded-2xl text-hero-ink"
      aria-hidden
    >
      {/* App chrome */}
      <div className="flex min-w-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <p className="min-w-0 truncate font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight text-white">
            {labels.brand}
          </p>
          {labels.sampleBadge ? (
            <span className="shrink-0 rounded bg-accent/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase">
              {labels.sampleBadge}
            </span>
          ) : null}
        </div>
        <div className="flex max-w-[62%] shrink-0 gap-1 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:max-w-[70%]">
          {NAV.map(({ key, Icon }, i) => (
            <span
              key={key}
              className={`inline-flex shrink-0 flex-col items-center gap-0.5 rounded-lg px-1.5 py-1 text-[9px] sm:flex-row sm:gap-1 sm:px-2 sm:text-[10px] ${
                i === 0
                  ? "bg-accent/20 text-white"
                  : "text-muted dark:text-white/40"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0 sm:h-3 sm:w-3" strokeWidth={1.75} />
              <span className="max-w-[3.25rem] truncate sm:max-w-none sm:whitespace-nowrap">
                {labels[key as keyof typeof labels]}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-accent uppercase">
            {labels.overview}
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-white sm:text-2xl">
            {labels.greeting}
          </p>
          <p className="mt-1 text-sm text-muted dark:text-white/50">{labels.subtitle}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Metric
            label={labels.metricVehicles}
            value={<CountUp value={1} className="tabular-nums" />}
            Icon={Car}
          />
          <Metric
            label={labels.metricKm}
            value={
              <CountUp value={124500} className="tabular-nums text-[0.95rem]" />
            }
            Icon={Gauge}
          />
          <Metric
            label={labels.metricCosts}
            value={
              <>
                €
                <CountUp value={2140} className="tabular-nums" />
              </>
            }
            Icon={Wallet}
          />
          <Metric
            label={labels.metricDue}
            value={<CountUp value={3} className="tabular-nums" />}
            Icon={TriangleAlert}
          />
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 transition hover:border-accent/35">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                {labels.carName}
              </p>
              <p className="mt-0.5 text-xs text-muted dark:text-white/45">{labels.carMeta}</p>
            </div>
            <span className="rounded-md bg-emerald-400/15 px-2 py-1 text-[10px] font-semibold tracking-wide text-emerald-300 uppercase">
              {labels.status}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-white/8 bg-black/20 px-2.5 py-2">
              <p className="text-[10px] text-muted dark:text-white/40">{labels.lastService}</p>
              <p className="mt-1 text-xs font-medium text-white">
                {labels.lastServiceValue}
              </p>
            </div>
            <div className="rounded-lg border border-white/8 bg-black/20 px-2.5 py-2">
              <p className="text-[10px] text-muted dark:text-white/40">{labels.costsTrend}</p>
              <DrawChart className="mt-1 h-6 w-full text-accent" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-accent/30 bg-gradient-to-br from-accent/20 to-accent/5 p-3.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-sky-200 uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            {labels.aiTitle}
          </p>
          <p className="mt-1.5 text-sm leading-snug text-white/80">
            {labels.aiHint}
          </p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="animate-bar-fill h-full w-[72%] rounded-full bg-accent" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  Icon,
}: {
  label: string;
  value: React.ReactNode;
  Icon: typeof Car;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.035] p-2.5 transition hover:border-accent/30 hover:bg-accent/5">
      <Icon className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
      <p className="mt-2 text-[10px] text-muted dark:text-white/40">{label}</p>
      <p className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
        {value}
      </p>
    </div>
  );
}
