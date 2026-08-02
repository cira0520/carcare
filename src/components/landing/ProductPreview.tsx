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
    <div
      className="relative w-full max-w-lg select-none"
      aria-hidden
    >
      <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,rgba(15,122,98,0.28),transparent_70%)] blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0c1219]/95 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-sm">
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
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#2dd4a8] uppercase">
                {labels.statusGood}
              </p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                {labels.vehicle}
              </p>
              <p className="mt-0.5 text-sm text-white/55">{labels.meta}</p>
            </div>
            <div className="flex h-14 w-20 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[10px] text-white/35">
              16:10
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-white/45">{labels.lastService}</p>
              <p className="mt-1 text-sm font-medium text-white">
                {labels.lastServiceValue}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <p className="text-[11px] text-white/45">{labels.costs}</p>
              <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-semibold text-white">
                {labels.costsValue}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#2dd4a8]/25 bg-[#0f7a62]/15 p-3">
            <p className="text-[11px] font-semibold tracking-wide text-[#2dd4a8] uppercase">
              {labels.ai}
            </p>
            <p className="mt-1.5 text-sm leading-snug text-white/80">
              {labels.aiHint}
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] p-3">
            <div className="grid h-12 w-12 shrink-0 grid-cols-3 gap-0.5 rounded bg-white p-1.5">
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className={`rounded-[1px] ${
                    [0, 2, 4, 6, 8].includes(i) ? "bg-[#0c1219]" : "bg-transparent"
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
