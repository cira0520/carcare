"use client";

import {
  LayoutDashboard,
  Car,
  Sparkles,
  FileText,
  MoreHorizontal,
  BadgeCheck,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";

export type MobileNavItem = {
  href: string;
  label: string;
  icon: "home" | "garage" | "ai" | "reports" | "market" | "more";
};

const ICONS: Record<MobileNavItem["icon"], LucideIcon> = {
  home: LayoutDashboard,
  garage: Car,
  ai: Sparkles,
  reports: FileText,
  market: BadgeCheck,
  more: MoreHorizontal,
};

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  if (href === "/app/profile") {
    return (
      pathname.startsWith("/app/profile") ||
      pathname.startsWith("/app/billing") ||
      pathname.startsWith("/app/marketplace") ||
      pathname.startsWith("/app/reminders") ||
      pathname.startsWith("/marketplace") ||
      pathname === "/workshop" ||
      pathname.startsWith("/workshop/")
    );
  }
  if (href === "/marketplace") {
    return pathname === "/marketplace" || pathname.startsWith("/marketplace/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppMobileNav({ items }: { items: MobileNavItem[] }) {
  const pathname = usePathname();

  return (
    <nav
      className="app-mobile-nav fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-steel/95 backdrop-blur-xl md:hidden"
      aria-label="Primary"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-between px-2 pt-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = ICONS[item.icon];
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] font-semibold tracking-wide ${
                  active
                    ? "text-accent"
                    : "text-muted hover:text-foreground"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <Icon
                  className="h-5 w-5"
                  strokeWidth={active ? 2.25 : 1.75}
                  aria-hidden
                />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
