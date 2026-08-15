"use client";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Users,
  Wrench,
  Car,
  ScanSearch,
  CreditCard,
  Bot,
  MessageSquare,
  Bell,
  FileText,
  Handshake,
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
  analytics: ChartNoAxesCombined,
  users: Users,
  workshops: Wrench,
  vehicles: Car,
  vin: ScanSearch,
  billing: CreditCard,
  ai: Bot,
  communications: MessageSquare,
  notifications: Bell,
  cms: FileText,
  partners: Handshake,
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
  const items = groups.flatMap((g) => g.items);

  return (
    <nav className="flex gap-1 overflow-x-auto px-2 pb-3 md:flex-1 md:flex-col md:gap-0.5 md:overflow-y-auto md:px-2 md:pb-4">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = ICONS[item.iconKey];
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-chip flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm whitespace-nowrap ${
              active
                ? "bg-accent/15 font-medium text-foreground"
                : "text-muted hover:bg-background/70 hover:text-foreground"
            }`}
          >
            <Icon
              className={`nav-chip-icon h-4 w-4 shrink-0 ${active ? "text-accent" : ""}`}
            />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
