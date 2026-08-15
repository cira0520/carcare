import { Link } from "@/i18n/navigation";
import { Badge, type BadgeTone } from "@/components/ui/Badge";

export type VehicleCardProps = {
  href: string;
  make: string;
  model: string;
  year: number;
  currentKm: number;
  photoUrl?: string | null;
  engine?: string | null;
  locale: string;
  statusLabel?: string;
  statusTone?: BadgeTone;
  healthScore?: number | null;
  integrityScore?: number | null;
  healthLabel?: string;
  integrityLabel?: string;
  attentionLine?: string | null;
  noPhotoLabel: string;
  viewLabel?: string;
};

export function VehicleCard({
  href,
  make,
  model,
  year,
  currentKm,
  photoUrl,
  engine,
  locale,
  statusLabel,
  statusTone = "neutral",
  healthScore,
  integrityScore,
  healthLabel = "Health",
  integrityLabel = "Integrity",
  attentionLine,
  noPhotoLabel,
  viewLabel,
}: VehicleCardProps) {
  return (
    <Link
      href={href}
      className="hover-glow group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-[var(--shadow-card)] transition-[border-color,box-shadow,transform] duration-300 ease-[var(--ease-premium)] hover:border-accent/35"
    >
      <div className="aspect-[16/10] bg-background">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 ease-[var(--ease-premium)] group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[linear-gradient(145deg,#1a2436_0%,#0e1420_100%)] text-sm text-muted">
            <span className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-muted/40">
              {make.slice(0, 1)}
              {model.slice(0, 1)}
            </span>
            <span className="sr-only">{noPhotoLabel}</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4 md:p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-foreground">
              {make} {model}
            </p>
            <p className="mt-0.5 text-sm text-muted">
              {[year, engine, `${currentKm.toLocaleString(locale)} km`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          {statusLabel ? <Badge tone={statusTone}>{statusLabel}</Badge> : null}
        </div>

        {(healthScore != null || integrityScore != null) && (
          <div className="mt-auto grid grid-cols-2 gap-2 border-t border-border/60 pt-3">
            {healthScore != null ? (
              <div>
                <p className="text-[10px] tracking-[0.14em] text-muted uppercase">
                  {healthLabel}
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-semibold tabular-nums text-foreground">
                  {healthScore}
                </p>
              </div>
            ) : null}
            {integrityScore != null ? (
              <div>
                <p className="text-[10px] tracking-[0.14em] text-muted uppercase">
                  {integrityLabel}
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-semibold tabular-nums text-foreground">
                  {integrityScore}
                </p>
              </div>
            ) : null}
          </div>
        )}

        {attentionLine ? (
          <p className="rounded-lg border border-amber-500/25 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-100/90">
            {attentionLine}
          </p>
        ) : null}

        {viewLabel ? (
          <p className="text-sm font-semibold text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
            {viewLabel} →
          </p>
        ) : null}
      </div>
    </Link>
  );
}
