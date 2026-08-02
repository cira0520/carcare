import type { ReactNode } from "react";

type SurfaceProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
  /** Softer glass panel vs solid surface */
  tone?: "solid" | "glass" | "muted";
  padding?: "none" | "sm" | "md" | "lg";
};

const toneClass: Record<NonNullable<SurfaceProps["tone"]>, string> = {
  solid: "border border-border/80 bg-surface shadow-[var(--shadow-soft)]",
  glass: "glass shadow-[var(--shadow-soft)]",
  muted: "border border-border/60 bg-background/70",
};

const padClass: Record<NonNullable<SurfaceProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 md:p-6",
  lg: "p-6 md:p-8",
};

export function Surface({
  children,
  className = "",
  as: Tag = "div",
  tone = "solid",
  padding = "md",
}: SurfaceProps) {
  return (
    <Tag
      className={`rounded-xl ${toneClass[tone]} ${padClass[padding]} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
