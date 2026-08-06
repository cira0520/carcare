import type { LucideIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";

type AppNavChipProps = {
  label: string;
  active: boolean;
  Icon: LucideIcon;
  href?: string;
  onClick?: () => void;
};

const chipClass = (active: boolean) =>
  `nav-chip group relative inline-flex shrink-0 flex-col items-center gap-1 rounded-xl px-2 py-2 text-center lg:flex-row lg:gap-2 lg:rounded-lg lg:px-3 lg:py-2 lg:text-left text-sm font-medium min-w-[3.75rem] lg:min-w-0 touch-manipulation ${
    active
      ? "bg-accent/12 text-foreground"
      : "text-muted hover:bg-background/80 hover:text-foreground"
  }`;

const iconClass = (active: boolean) =>
  `nav-chip-icon inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl lg:h-7 lg:w-7 lg:rounded-md ${
    active
      ? "bg-accent text-white shadow-[0_8px_18px_-10px_color-mix(in_oklab,var(--accent)_90%,black)]"
      : "bg-background text-muted group-hover:text-accent"
  }`;

export function AppNavChip({
  label,
  active,
  Icon,
  href,
  onClick,
}: AppNavChipProps) {
  const body = (
    <>
      <span className={iconClass(active)}>
        <Icon className="h-4 w-4 lg:h-3.5 lg:w-3.5" strokeWidth={2} aria-hidden />
      </span>
      <span className="nav-chip-label w-full px-0.5 text-center text-[10px] leading-tight line-clamp-2 lg:w-auto lg:px-0 lg:text-sm lg:line-clamp-none lg:whitespace-nowrap">
        {label}
      </span>
      {active ? (
        <span
          className="absolute inset-x-2 bottom-0 hidden h-0.5 rounded-full bg-accent lg:block lg:inset-x-3 lg:-bottom-0.5"
          aria-hidden
        />
      ) : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={chipClass(active)} aria-current={active ? "page" : undefined}>
        {body}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={chipClass(active)} aria-current={active ? "page" : undefined}>
      {body}
    </button>
  );
}
