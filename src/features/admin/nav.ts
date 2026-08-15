export type AdminNavItem = {
  href: string;
  labelKey: string;
  iconKey:
    | "dashboard"
    | "analytics"
    | "users"
    | "workshops"
    | "vehicles"
    | "vin"
    | "billing"
    | "ai"
    | "communications"
    | "notifications"
    | "cms"
    | "partners"
    | "support"
    | "audit"
    | "system"
    | "settings";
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
        iconKey: "dashboard",
        permission: "dashboard:read",
      },
      {
        href: "/admin/analytics",
        labelKey: "analytics",
        iconKey: "analytics",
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
        iconKey: "users",
        permission: "users:read",
      },
      {
        href: "/admin/workshops",
        labelKey: "workshops",
        iconKey: "workshops",
        permission: "workshops:read",
      },
      {
        href: "/admin/vehicles",
        labelKey: "vehicles",
        iconKey: "vehicles",
        permission: "vehicles:read",
      },
      {
        href: "/admin/vin-lookups",
        labelKey: "vinLookups",
        iconKey: "vin",
        permission: "vehicles:read",
      },
      {
        href: "/admin/billing",
        labelKey: "billing",
        iconKey: "billing",
        permission: "billing:read",
      },
      {
        href: "/admin/ai",
        labelKey: "ai",
        iconKey: "ai",
        permission: "ai:read",
      },
      {
        href: "/admin/communications",
        labelKey: "communications",
        iconKey: "communications",
        permission: "comms:read",
      },
      {
        href: "/admin/notifications",
        labelKey: "notifications",
        iconKey: "notifications",
        permission: "comms:read",
      },
      {
        href: "/admin/cms",
        labelKey: "cms",
        iconKey: "cms",
        permission: "cms:read",
      },
      {
        href: "/admin/partners",
        labelKey: "partners",
        iconKey: "partners",
        permission: "cms:read",
      },
      {
        href: "/admin/support",
        labelKey: "support",
        iconKey: "support",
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
        iconKey: "audit",
        permission: "audit:read",
      },
      {
        href: "/admin/system",
        labelKey: "system",
        iconKey: "system",
        permission: "system:read",
      },
      {
        // Own-account 2FA — every admin must be able to reach it.
        href: "/admin/settings",
        labelKey: "settings",
        iconKey: "settings",
      },
    ],
  },
];

/** Flat list kept for any callers that still need it. */
export const ADMIN_NAV: AdminNavItem[] = ADMIN_NAV_GROUPS.flatMap(
  (g) => g.items,
);
