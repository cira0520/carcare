/**
 * Official-style payment gateway badges (Lemon Squeezy + NOWPayments).
 * Logos: Lemon mark from brand CDN (local copy); NOWPayments scheme logo.
 */

type Tone = "light" | "dark";

type GatewayBadgeProps = {
  tone?: Tone;
  className?: string;
};

const shell: Record<Tone, string> = {
  light:
    "border-border/80 bg-background/90 text-foreground shadow-[var(--shadow-soft)]",
  dark: "border-white/15 bg-white/5 text-hero-ink",
};

export function LemonSqueezyBadge({
  tone = "light",
  className = "",
}: GatewayBadgeProps) {
  return (
    <a
      href="https://www.lemonsqueezy.com"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2.5 rounded-xl border px-3 py-2 transition hover:border-accent/40 ${shell[tone]} ${className}`.trim()}
      aria-label="Payments by Lemon Squeezy"
    >
      {/* Local copy of Lemon Squeezy brand mark */}
      <img
        src="/images/payments/lemonsqueezy-mark.svg"
        alt=""
        width={18}
        height={24}
        className="h-6 w-auto shrink-0"
      />
      <span className="flex flex-col leading-tight">
        <span className="text-[10px] font-medium tracking-wide text-muted uppercase opacity-80 dark:text-hero-ink/60">
          Payments by
        </span>
        <span className="text-sm font-semibold tracking-tight">
          Lemon Squeezy
        </span>
      </span>
    </a>
  );
}

export function NowPaymentsBadge({
  tone = "light",
  className = "",
}: GatewayBadgeProps) {
  return (
    <a
      href="https://nowpayments.io"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2.5 rounded-xl border px-3 py-2 transition hover:border-emerald-500/40 ${shell[tone]} ${className}`.trim()}
      aria-label="Crypto payments by NOWPayments"
    >
      <img
        src="/images/payments/nowpayments-logo.png"
        alt="NOWPayments"
        width={120}
        height={18}
        className="h-[18px] w-auto max-w-[140px] object-contain object-left"
      />
    </a>
  );
}

type PaymentGatewaysStripProps = {
  title: string;
  lemonCaption: string;
  cryptoCaption: string;
  methodsLabel: string;
  methods: string[];
  lemonLive?: boolean;
  cryptoLive?: boolean;
  tone?: Tone;
  className?: string;
};

/** Pricing / footer strip: official gateway badges + accepted methods. */
export function PaymentGatewaysStrip({
  title,
  lemonCaption,
  cryptoCaption,
  methodsLabel,
  methods,
  lemonLive = true,
  cryptoLive = true,
  tone = "light",
  className = "",
}: PaymentGatewaysStripProps) {
  return (
    <div className={className}>
      <p
        className={`text-xs font-semibold tracking-[0.16em] uppercase ${
          tone === "dark" ? "text-hero-ink/55" : "text-muted"
        }`}
      >
        {title}
      </p>

      <div className="mt-4 flex flex-wrap items-stretch gap-3">
        {lemonLive ? (
          <div className="flex flex-col gap-1.5">
            <LemonSqueezyBadge tone={tone} />
            <p
              className={`max-w-[220px] text-[11px] leading-snug ${
                tone === "dark" ? "text-hero-ink/55" : "text-muted"
              }`}
            >
              {lemonCaption}
            </p>
          </div>
        ) : null}
        {cryptoLive ? (
          <div className="flex flex-col gap-1.5">
            <NowPaymentsBadge tone={tone} />
            <p
              className={`max-w-[220px] text-[11px] leading-snug ${
                tone === "dark" ? "text-hero-ink/55" : "text-muted"
              }`}
            >
              {cryptoCaption}
            </p>
          </div>
        ) : null}
      </div>

      {lemonLive && methods.length > 0 ? (
        <div className="mt-5">
          <p
            className={`text-[11px] ${
              tone === "dark" ? "text-hero-ink/50" : "text-muted"
            }`}
          >
            {methodsLabel}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={methodsLabel}>
            {methods.map((name) => (
              <li
                key={name}
                className={
                  tone === "dark"
                    ? "rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-hero-ink/85"
                    : "rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground"
                }
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
