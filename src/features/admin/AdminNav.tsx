"use client";

import {
  LayoutDashboard,
  Users,
  Wrench,
  Car,
  CreditCard,
  Bot,
  MessageSquare,
  FileText,
  LifeBuoy,
  ScrollText,
  Activity,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import type { AdminNavGroup, AdminNavItem } from "@/features/admin/nav";

const ICONS: Record<AdminNavItem["iconKey"], LucideIcon> = {
  dashboard: LayoutDashboard,
  users: Users,
  workshops: Wrench,
  vehicles: Car,
  billing: CreditCard,
  ai: Bot,
  communications: MessageSquare,
  cms: FileText,
  support: LifeBuoy,
  audit: ScrollText,
  system: Activity,
  settings: Settings,
};

type Props = {
  groups: {
    groupKey: AdminNavGroup["groupKey"];
    label: string;
    items: {
      href: string;
      label: string;
      iconKey: AdminNavItem["iconKey"];
    }[];
  }[];
};

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav({ groups }: Props) {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-1 md:flex-col md:gap-5 md:overflow-y-auto md:overflow-x-visible md:px-3 md:pb-6">
      {groups.map((group) => (
        <div key={group.groupKey} className="flex gap-1 md:flex-col md:gap-0.5">
          <p className="hidden px-3 pt-1 pb-1.5 text-[10px] font-semibold tracking-[0.14em] text-muted uppercase md:block">
            {group.label}
          </p>
          {group.items.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = ICONS[item.iconKey];
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm whitespace-nowrap transition-colors ${
                  active
                    ? "bg-background font-medium text-foreground shadow-sm ring-1 ring-border"
                    : "text-muted hover:bg-background/70 hover:text-foreground"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? "text-accent" : ""}`}
                />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
