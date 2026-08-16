"use client";

import { QrCode, Gauge, Sparkles, ShieldCheck } from "lucide-react";

type HeroPassportPreviewProps = {
  labels: {
    sampleBadge: string;
    title: string;
    vehicle: string;
    meta: string;
    mileage: string;
    mileageValue: string;
    status: string;
    qrLabel: string;
    servicesTitle: string;
    privacy: string;
    services: { date: string; work: string; km: string }[];
  };
};

/** Realistic digital vehicle passport card for the hero visual. */
export function HeroPassportPreview({ labels }: HeroPassportPreviewProps) {
  return (
    <div
      className="dash-card hover-glow relative w-full overflow-hidden rounded-2xl text-hero-ink"
      aria-hidden
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <p className="font-[family-name:var(--font-display)] text-sm font-semibold tracking-tight text-white">
          {labels.title}
        </p>
        <span className="rounded bg-accent/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase">
          {labels.sampleBadge}
        </span>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-xl font-semibold text-white sm:text-2xl">
              {labels.vehicle}
            </p>
            <p className="mt-1 text-sm text-white/50">{labels.meta}</p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-emerald-400/15 px-2 py-1 text-[10px] font-semibold tracking-wide text-emerald-300 uppercase">
              <ShieldCheck className="h-3 w-3" strokeWidth={2} />
              {labels.status}
            </p>
          </div>
          <div className="flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-xl border border-accent/40 bg-gradient-to-br from-accent/25 to-accent/5 p-2 shadow-[0_12px_40px_-16px_rgba(37,99,235,0.7)]">
            <QrCode className="h-14 w-14 text-accent" strokeWidth={1.4} />
            <span className="mt-1 text-[9px] font-semibold tracking-wide text-sky-200/85 uppercase">
              {labels.qrLabel}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <Gauge className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
            <p className="mt-2 text-[10px] text-white/40">{labels.mileage}</p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
              {labels.mileageValue}
            </p>
          </div>
          <div className="rounded-xl border border-accent/25 bg-accent/10 p-3">
            <Sparkles className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
            <p className="mt-2 text-[10px] text-sky-200/70">{labels.servicesTitle}</p>
            <p className="mt-0.5 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
              {labels.services.length}
            </p>
          </div>
        </div>

        <ul className="divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.03]">
          {labels.services.map((row) => (
            <li
              key={`${row.date}-${row.work}`}
              className="grid grid-cols-[4.25rem_1fr_auto] gap-2 px-3 py-2.5 text-xs sm:text-sm"
            >
              <span className="text-white/45">{row.date}</span>
              <span className="font-medium text-white/90">{row.work}</span>
              <span className="tabular-nums text-white/45">{row.km}</span>
            </li>
          ))}
        </ul>

        <p className="text-xs leading-relaxed text-white/45">{labels.privacy}</p>
      </div>
    </div>
  );
}
