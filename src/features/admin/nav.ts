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

export type AdminNavItem = {
  href: string;
  labelKey: string;
  icon: LucideIcon;
  permission?: string;
};

export type AdminNavGroup = {
  groupKey: "overview" | "platform" | "ops";
  items: AdminNavItem[];
};

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    groupKey: "overview",
    items: [
      {
        href: "/admin",
        labelKey: "dashboard",
        icon: LayoutDashboard,
        permission: "dashboard:read",
      },
    ],
  },
  {
    groupKey: "platform",
    items: [
      {
        href: "/admin/users",
        labelKey: "users",
        icon: Users,
        permission: "users:read",
      },
      {
        href: "/admin/workshops",
        labelKey: "workshops",
        icon: Wrench,
        permission: "workshops:read",
      },
      {
        href: "/admin/vehicles",
        labelKey: "vehicles",
        icon: Car,
        permission: "vehicles:read",
      },
      {
        href: "/admin/billing",
        labelKey: "billing",
        icon: CreditCard,
        permission: "billing:read",
      },
      {
        href: "/admin/ai",
        labelKey: "ai",
        icon: Bot,
        permission: "ai:read",
      },
      {
        href: "/admin/communications",
        labelKey: "communications",
        icon: MessageSquare,
        permission: "comms:read",
      },
      {
        href: "/admin/cms",
        labelKey: "cms",
        icon: FileText,
        permission: "cms:read",
      },
      {
        href: "/admin/support",
        labelKey: "support",
        icon: LifeBuoy,
        permission: "support:read",
      },
    ],
  },
  {
    groupKey: "ops",
    items: [
      {
        href: "/admin/audit",
        labelKey: "audit",
        icon: ScrollText,
        permission: "audit:read",
      },
      {
        href: "/admin/system",
        labelKey: "system",
        icon: Activity,
        permission: "system:read",
      },
      {
        href: "/admin/settings",
        labelKey: "settings",
        icon: Settings,
        permission: "system:write",
      },
    ],
  },
];

/** Flat list kept for any callers that still need it. */
export const ADMIN_NAV: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap(
  (g) => g.items,
);
