import type { WorkshopRole } from "@/lib/db/schema/workshop";

export const WORKSHOP_PERMISSIONS = [
  "dashboard.read",
  "customers.read",
  "customers.write",
  "vehicles.read",
  "vehicles.write",
  "work_orders.read",
  "work_orders.write",
  "records.read",
  "records.write",
  "calendar.read",
  "stats.read",
  "ai.use",
  "team.read",
  "team.write",
  "settings.write",
  "billing.manage",
  "reviews.write",
  "communications.read",
  "communications.write",
  "communications.settings",
] as const;

export type WorkshopPermission = (typeof WORKSHOP_PERMISSIONS)[number];

const ALL: WorkshopPermission[] = [...WORKSHOP_PERMISSIONS];

const ROLE_PERMISSIONS: Record<WorkshopRole, WorkshopPermission[]> = {
  owner: ALL,
  manager: ALL.filter((p) => p !== "billing.manage"),
  reception: [
    "dashboard.read",
    "customers.read",
    "customers.write",
    "vehicles.read",
    "vehicles.write",
    "work_orders.read",
    "work_orders.write",
    "records.read",
    "calendar.read",
    "ai.use",
    "team.read",
    "communications.read",
    "communications.write",
  ],
  mechanic: [
    "dashboard.read",
    "customers.read",
    "vehicles.read",
    "work_orders.read",
    "work_orders.write",
    "records.read",
    "records.write",
    "calendar.read",
    "ai.use",
    "communications.read",
    "communications.write",
  ],
  accountant: [
    "dashboard.read",
    "customers.read",
    "vehicles.read",
    "work_orders.read",
    "records.read",
    "stats.read",
    "billing.manage",
    "communications.read",
  ],
};

export function roleHasPermission(
  role: string,
  permission: WorkshopPermission,
): boolean {
  const perms = ROLE_PERMISSIONS[role as WorkshopRole];
  if (!perms) return false;
  return perms.includes(permission);
}
