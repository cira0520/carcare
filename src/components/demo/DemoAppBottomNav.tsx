"use client";

import {
  LayoutDashboard,
  Car,
  Sparkles,
  FileText,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";

export type DemoPrimaryTab =
  | "dashboard"
  | "vehicles"
  | "assistant"
  | "passport"
  | "profile";

const ICONS: Record<DemoPrimaryTab, LucideIcon> = {
  dashboard: LayoutDashboard,
  vehicles: Car,
  assistant: Sparkles,
  passport: FileText,
  profile: MoreHorizontal,
};

type DemoAppBottomNavProps = {
  active: string;
  onSelect: (key: DemoPrimaryTab) => void;
  labels: Record<DemoPrimaryTab, string>;
  ariaLabel: string;
};

/** Mirrors AppMobileNav for the interactive demo (button-based, no routes). */
export function DemoAppBottomNav({
  active,
  onSelect,
  labels,
  ariaLabel,
}: DemoAppBottomNavProps) {
  const keys: DemoPrimaryTab[] = [
    "dashboard",
    "vehicles",
    "assistant",
    "passport",
    "profile",
  ];

  return (
    <nav
      className="app-mobile-nav fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-steel/95 backdrop-blur-xl md:hidden"
      aria-label={ariaLabel}
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
        {keys.map((key) => {
          const Icon = ICONS[key];
          const isActive =
            active === key ||
            (key === "profile" &&
              [
                "billing",
                "marketplace",
                "reminders",
                "vin",
                "fuel",
                "expenses",
              ].includes(active));
          return (
            <li key={key} className="flex-1">
              <button
                type="button"
                onClick={() => onSelect(key)}
                className={`flex w-full flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-semibold tracking-wide ${
                  isActive ? "text-accent" : "text-muted"
                }`}
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={isActive ? 2.25 : 1.75}
                  aria-hidden
                />
                <span>{labels[key]}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
