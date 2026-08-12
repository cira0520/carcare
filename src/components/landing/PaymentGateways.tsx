/**
 * Compact “Payments by …” badges for footer / billing / pricing.
 */

type Tone = "light" | "dark";

type GatewayBadgeProps = {
  tone?: Tone;
  className?: string;
};

const shell: Record<Tone, string> = {
  light:
    "border-border/70 bg-background/80 text-foreground",
  dark: "border-white/12 bg-white/[0.04] text-hero-ink",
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
      className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 transition hover:border-accent/35 ${shell[tone]} ${className}`.trim()}
      aria-label="Payments by Lemon Squeezy"
    >
      <img
        src="/images/payments/lemonsqueezy-mark.svg"
        alt=""
        width={14}
        height={18}
        className="h-[18px] w-auto shrink-0 opacity-90"
      />
      <span className="flex flex-col leading-none">
        <span
          className={`text-[9px] font-medium tracking-wide uppercase ${
            tone === "dark" ? "text-hero-ink/50" : "text-muted"
          }`}
        >
          Payments by
        </span>
        <span className="mt-0.5 text-xs font-semibold tracking-tight">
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
      className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 transition hover:border-emerald-500/35 ${shell[tone]} ${className}`.trim()}
      aria-label="Crypto by NOWPayments"
    >
      <img
        src="/images/payments/nowpayments-logo.png"
        alt="NOWPayments"
        width={100}
        height={15}
        className="h-[15px] w-auto max-w-[120px] object-contain object-left opacity-90"
      />
    </a>
  );
}
