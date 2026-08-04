"use client";

import {
  LayoutDashboard,
  Car,
  Wallet,
  Bell,
  Sparkles,
  CreditCard,
  Wrench,
  User,
  BadgeCheck,
  Fuel,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";

export type AppNavIconKey =
  | "dashboard"
  | "vehicles"
  | "expenses"
  | "fuel"
  | "reminders"
  | "assistant"
  | "billing"
  | "workshop"
  | "profile"
  | "marketplace";

const ICONS: Record<AppNavIconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  vehicles: Car,
  expenses: Wallet,
  fuel: Fuel,
  reminders: Bell,
  assistant: Sparkles,
  billing: CreditCard,
  workshop: Wrench,
  profile: User,
  marketplace: BadgeCheck,
};

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  if (href === "/workshop") {
    return pathname === "/workshop" || pathname.startsWith("/workshop/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

type Item = {
  href: string;
  label: string;
  iconKey: AppNavIconKey;
};

export function AppChromeNav({ items }: { items: Item[] }) {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-1 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Main"
    >
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = ICONS[item.iconKey];
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`group relative inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
              active
                ? "bg-accent/12 text-foreground"
                : "text-muted hover:bg-background/80 hover:text-foreground"
            }`}
          >
            <span
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors ${
                active
                  ? "bg-accent text-white shadow-[0_8px_18px_-10px_color-mix(in_oklab,var(--accent)_90%,black)]"
                  : "bg-background text-muted group-hover:text-accent"
              }`}
            >
              <Icon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden />
            </span>
            <span>{item.label}</span>
            {active ? (
              <span
                className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-accent"
                aria-hidden
              />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
