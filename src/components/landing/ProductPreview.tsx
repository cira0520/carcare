/**
 * Decorative product UI preview for the landing hero.
 * Mirrors the real dashboard language (vehicle health, costs, AI, passport).
 */
export function ProductPreview({
  labels,
}: {
  labels: {
    eyebrow: string;
    vehicle: string;
    meta: string;
    statusGood: string;
    lastService: string;
    lastServiceValue: string;
    costs: string;
    costsValue: string;
    ai: string;
    aiHint: string;
    passport: string;
    passportHint: string;
  };
}) {
  return (
    <div className="relative w-full max-w-lg select-none" aria-hidden>
      <div className="absolute -inset-10 rounded-[2.75rem] bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.4),transparent_68%)] blur-3xl" />
      <div className="absolute -right-6 top-8 h-48 w-48 rounded-full bg-accent/30 blur-3xl" />
      <div className="absolute -left-8 bottom-6 h-36 w-36 rounded-full bg-white/5 blur-3xl" />

      {/* Back glass layer for depth */}
      <div className="absolute -right-3 top-8 bottom-8 w-[92%] rotate-2 rounded-2xl border border-white/8 bg-white/[0.03] backdrop-blur-sm" />

      <div className="relative overflow-hidden rounded-2xl border border-white/16 bg-[#0a1017]/94 shadow-[0_48px_100px_-28px_rgba(0,0,0,0.85)] backdrop-blur-md">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/70 to-transparent" />

        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/18" />
          <span className="ml-3 text-[11px] tracking-[0.14em] text-muted dark:text-white/45 uppercase">
            {labels.eyebrow}
          </span>
        </div>

        {/* Decorative vehicle atmosphere strip (no stock photo dependency) */}
        <div className="relative h-28 overflow-hidden border-b border-white/8 sm:h-32">
          <div className="absolute inset-0 bg-[linear-gradient(120deg,#121a24_0%,#1a2834_40%,#2563eb_100%)] opacity-90" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(45,212,168,0.35),transparent_55%)]" />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0a1017] to-transparent" />
          <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#60a5fa] uppercase">
                <span className="animate-status-pulse inline-block h-1.5 w-1.5 rounded-full bg-[#60a5fa]" />
                {labels.statusGood}
              </p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white sm:text-xl">
                {labels.vehicle}
              </p>
            </div>
            <p className="rounded-md border border-white/12 bg-black/30 px-2 py-1 text-[10px] tracking-wide text-muted dark:text-white/55 backdrop-blur-sm">
              {labels.meta}
            </p>
          </div>
        </div>

        <div className="space-y-3 p-4 sm:space-y-3.5 sm:p-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur-sm">
              <p className="text-[11px] text-muted dark:text-white/45">{labels.lastService}</p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {labels.lastServiceValue}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5 backdrop-blur-sm">
              <p className="text-[11px] text-muted dark:text-white/45">{labels.costs}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                {labels.costsValue}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#60a5fa]/30 bg-gradient-to-br from-[#2563eb]/30 to-[#2563eb]/08 p-3.5">
            <p className="text-[11px] font-semibold tracking-wide text-[#60a5fa] uppercase">
              {labels.ai}
            </p>
            <p className="mt-1.5 text-sm leading-snug text-white/82">
              {labels.aiHint}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
            <div className="grid h-12 w-12 shrink-0 grid-cols-3 gap-0.5 rounded-md bg-white p-1.5 shadow-[0_8px_20px_-12px_rgba(255,255,255,0.5)]">
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className={`rounded-[1px] ${
                    [0, 2, 4, 6, 8].includes(i)
                      ? "bg-[#0c1219]"
                      : "bg-transparent"
                  }`}
                />
              ))}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{labels.passport}</p>
              <p className="mt-0.5 text-xs text-muted dark:text-white/50">{labels.passportHint}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
