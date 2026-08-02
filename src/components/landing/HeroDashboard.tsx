import {
  LayoutDashboard,
  History,
  Wrench,
  FileText,
  KeyRound,
  BarChart3,
  Sparkles,
  TrendingUp,
  Settings,
} from "lucide-react";

type HeroDashboardProps = {
  labels: {
    overview: string;
    timeline: string;
    serviceHistory: string;
    documents: string;
    ownership: string;
    reports: string;
    aiInsights: string;
    marketValue: string;
    settings: string;
    vehicle: string;
    vin: string;
    score: string;
    scoreValue: string;
    records: string;
    recordsValue: string;
    lastService: string;
    lastServiceValue: string;
    recent: string;
    eventService: string;
    eventInspection: string;
    eventRepair: string;
    aiTitle: string;
    aiStatus: string;
    maintenance: string;
    wear: string;
    nextService: string;
    marketTitle: string;
    marketPrice: string;
    user: string;
  };
};

const NAV = [
  { key: "overview", Icon: LayoutDashboard },
  { key: "timeline", Icon: History },
  { key: "serviceHistory", Icon: Wrench },
  { key: "documents", Icon: FileText },
  { key: "ownership", Icon: KeyRound },
  { key: "reports", Icon: BarChart3 },
  { key: "aiInsights", Icon: Sparkles },
  { key: "marketValue", Icon: TrendingUp },
  { key: "settings", Icon: Settings },
] as const;

export function HeroDashboard({ labels }: HeroDashboardProps) {
  return (
    <div
      className="dash-card relative w-full max-w-[34rem] overflow-hidden rounded-2xl text-hero-ink"
      aria-hidden
    >
      <div className="grid min-h-[22rem] grid-cols-[7.5rem_1fr] sm:grid-cols-[8.5rem_1fr]">
        <aside className="flex flex-col border-r border-white/8 bg-black/25 px-2 py-3">
          <nav className="flex flex-1 flex-col gap-0.5">
            {NAV.map(({ key, Icon }, i) => (
              <div
                key={key}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-[10px] sm:text-[11px] ${
                  i === 0
                    ? "bg-accent/20 text-white"
                    : "text-white/45"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span className="truncate">
                  {labels[key as keyof typeof labels]}
                </span>
              </div>
            ))}
          </nav>
          <div className="mt-2 border-t border-white/8 pt-2 px-1">
            <p className="truncate text-[10px] font-medium text-white/70">
              {labels.user}
            </p>
          </div>
        </aside>

        <div className="space-y-3 p-3 sm:p-4">
          <div>
            <p className="font-[family-name:var(--font-display)] text-base font-semibold text-white sm:text-lg">
              {labels.vehicle}
            </p>
            <p className="mt-0.5 text-[10px] tracking-wide text-white/40">
              {labels.vin}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-accent text-sm font-semibold text-accent">
                {labels.scoreValue}
              </div>
              <p className="mt-1.5 text-[10px] text-white/45">{labels.score}</p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
              <p className="text-[10px] text-white/45">{labels.records}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                {labels.recordsValue}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
              <p className="text-[10px] text-white/45">{labels.lastService}</p>
              <p className="mt-1 text-xs font-semibold text-white">
                {labels.lastServiceValue}
              </p>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-white/[0.035] p-2.5">
              <p className="text-[10px] font-semibold tracking-wide text-white/50 uppercase">
                {labels.recent}
              </p>
              <ul className="mt-2 space-y-1.5 text-[11px] text-white/75">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {labels.eventService}
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
                  {labels.eventInspection}
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-300" />
                  {labels.eventRepair}
                </li>
              </ul>
            </div>
            <div className="rounded-xl border border-accent/25 bg-accent/10 p-2.5">
              <p className="text-[10px] font-semibold tracking-wide text-accent uppercase">
                {labels.aiTitle}
              </p>
              <p className="mt-1 text-[11px] text-white/80">{labels.aiStatus}</p>
              <div className="mt-2 space-y-1.5">
                {[labels.maintenance, labels.wear, labels.nextService].map(
                  (row) => (
                    <div key={row}>
                      <p className="text-[9px] text-white/45">{row}</p>
                      <div className="mt-0.5 h-1 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full w-[70%] rounded-full bg-accent" />
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>

          <div className="flex items-end justify-between rounded-xl border border-white/10 bg-white/[0.035] px-3 py-2.5">
            <div>
              <p className="text-[10px] text-white/45">{labels.marketTitle}</p>
              <p className="font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                {labels.marketPrice}
              </p>
            </div>
            <svg viewBox="0 0 80 28" className="h-7 w-20 text-accent" aria-hidden>
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                points="0,22 12,18 24,20 36,12 48,14 60,8 80,4"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
