"use client";

import { Link, usePathname } from "@/i18n/navigation";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  BookMarked,
  CalendarDays,
  Car,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  MessagesSquare,
  Search,
  Settings,
  Sparkles,
  Users,
  UsersRound,
} from "lucide-react";

const WorkshopNavIcons: Record<string, LucideIcon> = {
  "/workshop": LayoutDashboard,
  "/workshop/customers": Users,
  "/workshop/vehicles": Car,
  "/workshop/work-orders": ClipboardList,
  "/workshop/records": BookMarked,
  "/workshop/calendar": CalendarDays,
  "/workshop/stats": BarChart3,
  "/workshop/ai": Sparkles,
  "/workshop/communications": MessagesSquare,
  "/workshop/team": UsersRound,
  "/workshop/billing": CreditCard,
  "/workshop/settings": Settings,
  "/workshop/search": Search,
};

type NavLinkProps = {
  href: string;
  label: string;
};

function isSidebarActive(pathname: string, href: string) {
  if (href === "/workshop") return pathname === "/workshop";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function IconSidebarLink({ href, label }: NavLinkProps) {
  const pathname = usePathname();
  const active = isSidebarActive(pathname, href);
  const Icon = WorkshopNavIcons[href] ?? LayoutDashboard;

  return (
    <Link
      href={href}
      className={`nav-chip inline-flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm ${
        active
          ? "bg-accent/15 font-medium text-foreground"
          : "text-muted hover:bg-accent/10 hover:text-accent"
      }`}
    >
      <Icon
        className={`nav-chip-icon h-4 w-4 shrink-0 ${active ? "text-accent opacity-100" : "opacity-80"}`}
        strokeWidth={1.75}
        aria-hidden
      />
      <span>{label}</span>
    </Link>
  );
}
