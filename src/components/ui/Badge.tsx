import type { ReactNode } from "react";

export type BadgeTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral"
  | "accent";

const TONE: Record<BadgeTone, string> = {
  success: "ds-badge ds-badge-success",
  warning: "ds-badge ds-badge-warning",
  danger: "ds-badge ds-badge-danger",
  info: "ds-badge ds-badge-info",
  neutral: "ds-badge ds-badge-neutral",
  accent:
    "ds-badge border-accent/35 bg-accent/10 text-accent",
};

type BadgeProps = {
  children: ReactNode;
  tone?: BadgeTone;
  icon?: ReactNode;
  className?: string;
};

/** Accessible status badge — always pair color with text (and optional icon). */
export function Badge({
  children,
  tone = "neutral",
  icon,
  className = "",
}: BadgeProps) {
  return (
    <span className={`${TONE[tone]} ${className}`.trim()}>
      {icon}
      {children}
    </span>
  );
}
