import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: { href: string; label: string };
  secondaryAction?: { href: string; label: string };
  className?: string;
  children?: ReactNode;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  className = "",
  children,
}: EmptyStateProps) {
  return (
    <div
      className={`dash-card flex flex-col items-center rounded-2xl px-6 py-12 text-center md:px-10 md:py-16 ${className}`.trim()}
      role="status"
    >
      {Icon ? (
        <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-border/80 bg-surface-elevated text-accent">
          <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
        </span>
      ) : null}
      <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground md:text-2xl">
        {title}
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
      {(action || secondaryAction || children) && (
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {action ? (
            <Link href={action.href} className="btn-primary">
              {action.label}
            </Link>
          ) : null}
          {secondaryAction ? (
            <Link href={secondaryAction.href} className="btn-outline">
              {secondaryAction.label}
            </Link>
          ) : null}
          {children}
        </div>
      )}
    </div>
  );
}
