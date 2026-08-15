"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";
import { CountUp } from "@/components/ui/CountUp";
import { ArrowRight, QrCode, Sparkles } from "lucide-react";

type TabKey = "dashboard" | "timeline" | "passport" | "ai";

type ProductDemoInteractiveProps = {
  sampleLabel: string;
  exploreHint: string;
  cta: string;
  tabs: Record<TabKey, string>;
  dashboard: {
    greeting: string;
    fleet: string;
    vehiclesLabel: string;
    vehiclesValue: number;
    costsLabel: string;
    costsValue: number;
    dueLabel: string;
    dueValue: number;
    car: string;
    carMeta: string;
    status: string;
  };
  timeline: {
    heading: string;
    rows: { date: string; work: string; shop: string; km: string }[];
  };
  passport: {
    heading: string;
    body: string;
    share: string;
  };
  ai: {
    heading: string;
    tip: string;
    detail: string;
  };
};

function Chrome({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2.5">
      <span className="h-2 w-2 rounded-full bg-white/20" />
      <span className="h-2 w-2 rounded-full bg-white/20" />
      <span className="h-2 w-2 rounded-full bg-white/20" />
      <span className="ml-2 text-[10px] tracking-[0.14em] text-white/40 uppercase">
        {title}
      </span>
    </div>
  );
}

export function ProductDemoInteractive({
  sampleLabel,
  exploreHint,
  cta,
  tabs,
  dashboard,
  timeline,
  passport,
  ai,
}: ProductDemoInteractiveProps) {
  const [tab, setTab] = useState<TabKey>("dashboard");
  const [expanded, setExpanded] = useState<string | null>(timeline.rows[0]?.work ?? null);
  const [aiOpen, setAiOpen] = useState(false);

  const order: TabKey[] = ["dashboard", "timeline", "passport", "ai"];

  return (
    <div className="mt-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
          {sampleLabel}
        </p>
        <p className="text-xs text-muted">{exploreHint}</p>
      </div>

      <div
        className="flex gap-1 overflow-x-auto rounded-xl border border-white/10 bg-white/[0.03] p-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Product preview"
      >
        {order.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`min-h-11 shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
              tab === key
                ? "bg-accent text-white shadow-sm"
                : "text-white/60 hover:bg-white/[0.05] hover:text-white"
            }`}
          >
            {tabs[key]}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-hidden rounded-2xl border border-white/12 bg-[#0a1017] shadow-[0_30px_70px_-28px_rgba(0,0,0,0.7)]">
        <Chrome title={tabs[tab]} />
        <div key={tab} className="animate-rise p-4 md:p-5">
          {tab === "dashboard" ? (
            <div className="space-y-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#60a5fa] uppercase">
                  {dashboard.greeting}
                </p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                  {dashboard.fleet}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Metric label={dashboard.vehiclesLabel} value={dashboard.vehiclesValue} />
                <Metric
                  label={dashboard.costsLabel}
                  value={dashboard.costsValue}
                  prefix="€"
                />
                <Metric label={dashboard.dueLabel} value={dashboard.dueValue} />
              </div>
              <div className="group hover-glow rounded-xl border border-white/10 bg-white/[0.04] p-3 transition">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-white">{dashboard.car}</p>
                    <p className="mt-0.5 text-xs text-white/45">{dashboard.carMeta}</p>
                  </div>
                  <span className="rounded-md bg-accent/20 px-2 py-1 text-[10px] font-semibold tracking-wide text-[#60a5fa] uppercase">
                    {dashboard.status}
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="animate-bar-fill h-full w-[72%] rounded-full bg-accent" />
                </div>
              </div>
            </div>
          ) : null}

          {tab === "timeline" ? (
            <div>
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                {timeline.heading}
              </p>
              <ul className="mt-4 space-y-2.5">
                {timeline.rows.map((row) => {
                  const open = expanded === row.work;
                  return (
                    <li key={row.date + row.work}>
                      <button
                        type="button"
                        onClick={() =>
                          setExpanded(open ? null : row.work)
                        }
                        className="grid w-full grid-cols-[4.5rem_1fr_auto] items-start gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2.5 text-left transition hover:border-accent/35"
                      >
                        <span className="text-[11px] text-white/45">{row.date}</span>
                        <span>
                          <span className="block text-sm font-medium text-white">
                            {row.work}
                          </span>
                          <span className="mt-0.5 block text-xs text-white/45">
                            {row.shop}
                          </span>
                          {open ? (
                            <span className="mt-2 block text-xs text-white/55">
                              {row.km} · {row.shop}
                            </span>
                          ) : null}
                        </span>
                        <span className="text-[11px] tabular-nums text-accent">
                          {row.km}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}

          {tab === "passport" ? (
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-2xl border border-dashed border-accent/40 bg-accent/10">
                <QrCode className="h-12 w-12 text-accent" strokeWidth={1.5} aria-hidden />
              </div>
              <div>
                <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                  {passport.heading}
                </p>
                <p className="mt-2 max-w-sm text-sm text-white/60">{passport.body}</p>
                <p className="mt-3 text-sm font-semibold text-accent">{passport.share}</p>
              </div>
            </div>
          ) : null}

          {tab === "ai" ? (
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                <Sparkles className="h-4 w-4 text-accent" strokeWidth={1.75} />
                {ai.heading}
              </p>
              <button
                type="button"
                onClick={() => setAiOpen((v) => !v)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-left transition hover:border-accent/35"
              >
                <p className="text-sm text-white/85">{ai.tip}</p>
                {aiOpen ? (
                  <p className="mt-2 text-xs leading-relaxed text-white/55">
                    {ai.detail}
                  </p>
                ) : (
                  <p className="mt-2 text-xs font-medium text-accent">…</p>
                )}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href="/register?intent=driver" className="btn-primary inline-flex !py-3">
          {cta}
          <ArrowRight className="ml-1.5 h-4 w-4" strokeWidth={2} aria-hidden />
        </Link>
        <Link
          href="/demo"
          className="text-sm font-semibold text-accent hover:underline"
        >
          {exploreHint}
        </Link>
      </div>
    </div>
  );
}

function Metric({
  label,
  value,
  prefix = "",
}: {
  label: string;
  value: number;
  prefix?: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2">
      <p className="text-[10px] text-white/45">{label}</p>
      <p className="mt-1 font-[family-name:var(--font-display)] text-sm font-semibold text-white">
        {prefix}
        <CountUp value={value} />
      </p>
    </div>
  );
}
