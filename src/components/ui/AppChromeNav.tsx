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
  FileBarChart,
  type LucideIcon,
} from "lucide-react";
import { usePathname } from "@/i18n/navigation";
import { AppNavChip } from "@/components/ui/AppNavChip";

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
  | "marketplace"
  | "reports";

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
  reports: FileBarChart,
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
      className="app-nav-scroll flex gap-1.5 overflow-x-auto pb-1 lg:gap-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="Main"
    >
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = ICONS[item.iconKey];
        return (
          <AppNavChip
            key={item.href}
            href={item.href}
            label={item.label}
            active={active}
            Icon={Icon}
          />
        );
      })}
    </nav>
  );
}
