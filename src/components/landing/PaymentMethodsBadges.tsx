type PaymentMethodsBadgesProps = {
  label: string;
  methods: string[];
  /** Optional status chip, e.g. "Coming soon" */
  badge?: string;
  className?: string;
  mutedClassName?: string;
};

/** Trust row for card + wallet payment brands (actual checkout is Stripe-hosted). */
export function PaymentMethodsBadges({
  label,
  methods,
  badge,
  className = "",
  mutedClassName = "text-muted",
}: PaymentMethodsBadgesProps) {
  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-2">
        <p className={`text-xs ${mutedClassName}`}>{label}</p>
        {badge ? (
          <span className="rounded border border-border bg-background px-2 py-0.5 text-[10px] font-semibold tracking-wide text-muted uppercase">
            {badge}
          </span>
        ) : null}
      </div>
      <ul className="mt-2 flex flex-wrap gap-2" aria-label={label}>
        {methods.map((name) => (
          <li
            key={name}
            className="rounded border border-dashed border-border bg-background/60 px-2.5 py-1 text-xs font-medium tracking-wide text-muted"
          >
            {name}
            {badge ? (
              <span className="ml-1.5 text-[10px] uppercase opacity-80">
                · {badge}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
