/** Neutral placeholder block used by route-level loading states. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`skeleton-premium rounded-lg bg-foreground/10 ${className}`}
      aria-hidden
    />
  );
}

/** Generic page shell: title, subtitle, and a few content rows. */
export function PageSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="page-enter space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-2/3 max-w-sm" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    </div>
  );
}

/** Stat-card grid used by dashboards. */
export function StatGridSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <div className="page-enter space-y-6" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-1/2 max-w-xs" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: cards }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  );
}
