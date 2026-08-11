import { Link } from "@/i18n/navigation";

type NowPaymentsPromoProps = {
  /** Short eyebrow above the title */
  eyebrow: string;
  title: string;
  body: string;
  cta?: string;
  /** Optional in-app href (e.g. /app/billing) */
  href?: string;
  className?: string;
};

/**
 * Compact “crypto via NOWPayments” trust strip for pricing / billing.
 * Links to NOWPayments for brand attribution (partner-style).
 */
export function NowPaymentsPromo({
  eyebrow,
  title,
  body,
  cta,
  href,
  className = "",
}: NowPaymentsPromoProps) {
  return (
    <aside
      className={`overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-background to-sky-500/5 p-5 md:p-6 ${className}`.trim()}
      aria-label={title}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-xl">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-600 uppercase dark:text-emerald-400">
            {eyebrow}
          </p>
          <h3 className="mt-2 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-foreground md:text-xl">
            {title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
          <p className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-wide text-muted">
            <span className="rounded border border-border/80 bg-background/70 px-2 py-0.5">
              BTC
            </span>
            <span className="rounded border border-border/80 bg-background/70 px-2 py-0.5">
              ETH
            </span>
            <span className="rounded border border-border/80 bg-background/70 px-2 py-0.5">
              USDT
            </span>
            <span className="rounded border border-border/80 bg-background/70 px-2 py-0.5">
              USDC
            </span>
            <span className="text-muted/80">+300</span>
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <a
            href="https://nowpayments.io"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-500/25 dark:text-emerald-200"
          >
            <span
              className="inline-block h-2 w-2 rounded-full bg-emerald-500"
              aria-hidden
            />
            NOWPayments
          </a>
          {href && cta ? (
            <Link
              href={href}
              className="text-sm font-medium text-accent hover:underline"
            >
              {cta}
            </Link>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
