import type { AdminRole } from "@/lib/db/schema/admin";

export type AdminPermission =
  | "dashboard:read"
  | "users:read"
  | "users:write"
  | "users:impersonate"
  | "users:delete"
  | "workshops:read"
  | "workshops:write"
  | "vehicles:read"
  | "vehicles:write"
  | "billing:read"
  | "billing:write"
  | "ai:read"
  | "ai:write"
  | "comms:read"
  | "comms:write"
  | "cms:read"
  | "cms:write"
  | "support:read"
  | "support:write"
  | "audit:read"
  | "system:read"
  | "system:write"
  | "admins:write";

const ALL: AdminPermission[] = [
  "dashboard:read",
  "users:read",
  "users:write",
  "users:impersonate",
  "users:delete",
  "workshops:read",
  "workshops:write",
  "vehicles:read",
  "vehicles:write",
  "billing:read",
  "billing:write",
  "ai:read",
  "ai:write",
  "comms:read",
  "comms:write",
  "cms:read",
  "cms:write",
  "support:read",
  "support:write",
  "audit:read",
  "system:read",
  "system:write",
  "admins:write",
];

const ROLE_PERMISSIONS: Record<AdminRole, AdminPermission[]> = {
  super_admin: ALL,
  platform_admin: [
    "dashboard:read",
    "users:read",
    "users:write",
    "users:impersonate",
    "workshops:read",
    "workshops:write",
    "vehicles:read",
    "vehicles:write",
    "billing:read",
    "billing:write",
    "cms:read",
    "cms:write",
    "support:read",
    "support:write",
    "audit:read",
  ],
  finance_admin: [
    "dashboard:read",
    "users:read",
    "workshops:read",
    "billing:read",
    "billing:write",
    "audit:read",
  ],
  support_admin: [
    "dashboard:read",
    "users:read",
    "workshops:read",
    "support:read",
    "support:write",
    "cms:read",
  ],
  developer_admin: [
    "dashboard:read",
    "system:read",
    "system:write",
    "ai:read",
    "ai:write",
    "comms:read",
    "audit:read",
  ],
};

export function isAdminRole(value: unknown): value is AdminRole {
  return (
    typeof value === "string" &&
    (Object.keys(ROLE_PERMISSIONS) as string[]).includes(value)
  );
}

export function can(role: string, permission: AdminPermission): boolean {
  if (!isAdminRole(role)) return false;
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsFor(role: string): AdminPermission[] {
  if (!isAdminRole(role)) return [];
  return ROLE_PERMISSIONS[role];
}
