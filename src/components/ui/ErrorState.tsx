"use client";

type ErrorStateProps = {
  title: string;
  description: string;
  retryLabel: string;
  onRetry: () => void;
  digest?: string;
};

/** Shared body for route-level error boundaries. */
export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  digest,
}: ErrorStateProps) {
  return (
    <div className="mx-auto max-w-lg px-5 py-16 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
        {title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">{description}</p>
      <button type="button" onClick={onRetry} className="btn-primary mt-6">
        {retryLabel}
      </button>
      {digest ? (
        <p className="mt-6 font-mono text-[11px] text-muted/70">{digest}</p>
      ) : null}
    </div>
  );
}
