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
      <div className="absolute -inset-8 rounded-[2.5rem] bg-[radial-gradient(ellipse_at_center,rgba(15,122,98,0.34),transparent_68%)] blur-3xl" />
      <div className="absolute -right-4 top-10 h-40 w-40 rounded-full bg-accent/25 blur-3xl" />

      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0c1219]/92 shadow-[0_40px_90px_-28px_rgba(0,0,0,0.75)] backdrop-blur-md">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />

        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
          <span className="ml-3 text-[11px] tracking-wide text-white/45 uppercase">
            {labels.eyebrow}
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-[#2dd4a8] uppercase">
                <span className="animate-status-pulse inline-block h-1.5 w-1.5 rounded-full bg-[#2dd4a8]" />
                {labels.statusGood}
              </p>
              <p className="mt-1.5 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                {labels.vehicle}
              </p>
              <p className="mt-0.5 text-sm text-white/55">{labels.meta}</p>
            </div>
            <div className="flex h-14 w-20 items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] text-[10px] text-white/40">
              16:10
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.045] p-3.5">
              <p className="text-[11px] text-white/45">{labels.lastService}</p>
              <p className="mt-1.5 text-sm font-medium text-white">
                {labels.lastServiceValue}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.045] p-3.5">
              <p className="text-[11px] text-white/45">{labels.costs}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                {labels.costsValue}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#2dd4a8]/28 bg-gradient-to-br from-[#0f7a62]/25 to-[#0f7a62]/08 p-3.5">
            <p className="text-[11px] font-semibold tracking-wide text-[#2dd4a8] uppercase">
              {labels.ai}
            </p>
            <p className="mt-1.5 text-sm leading-snug text-white/80">
              {labels.aiHint}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.045] p-3.5">
            <div className="grid h-12 w-12 shrink-0 grid-cols-3 gap-0.5 rounded-md bg-white p-1.5">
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
              <p className="mt-0.5 text-xs text-white/50">{labels.passportHint}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
