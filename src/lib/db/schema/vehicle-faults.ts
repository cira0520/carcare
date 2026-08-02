import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";

export const FAULT_KINDS = ["fault", "dtc"] as const;
export type FaultKind = (typeof FAULT_KINDS)[number];

export const FAULT_STATUSES = ["active", "resolved"] as const;
export type FaultStatus = (typeof FAULT_STATUSES)[number];

export const FAULT_SEVERITIES = ["low", "medium", "high"] as const;
export type FaultSeverity = (typeof FAULT_SEVERITIES)[number];

export const vehicleFaults = pgTable(
  "vehicle_faults",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 20 }).notNull().default("fault"),
    code: varchar("code", { length: 32 }),
    title: varchar("title", { length: 160 }).notNull(),
    description: text("description"),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    severity: varchar("severity", { length: 20 }),
    detectedAt: date("detected_at"),
    resolvedAt: date("resolved_at"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vehicle_faults_vehicle_id_idx").on(table.vehicleId),
    index("vehicle_faults_vehicle_status_idx").on(table.vehicleId, table.status),
  ],
);

export type VehicleFault = typeof vehicleFaults.$inferSelect;
export type NewVehicleFault = typeof vehicleFaults.$inferInsert;
