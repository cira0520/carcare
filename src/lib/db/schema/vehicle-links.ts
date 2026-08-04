import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";
import { workshops, workshopVehicles } from "./workshop";

export const VEHICLE_LINK_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "revoked",
] as const;

export type VehicleLinkStatus = (typeof VEHICLE_LINK_STATUSES)[number];

/**
 * Consent record joining a workshop's vehicle to the owner's vehicle.
 * A workshop may request the link, but only the owner can approve it —
 * approval is what allows workshop-entered services to appear as verified
 * history on the owner's timeline.
 */
export const vehicleLinkRequests = pgTable(
  "vehicle_link_requests",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    workshopVehicleId: uuid("workshop_vehicle_id")
      .notNull()
      .references(() => workshopVehicles.id, { onDelete: "cascade" }),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    status: varchar("status", { length: 16 }).notNull().default("pending"),
    respondedAt: timestamp("responded_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vehicle_link_requests_vehicle_idx").on(table.vehicleId, table.status),
    index("vehicle_link_requests_workshop_idx").on(
      table.workshopId,
      table.status,
    ),
    uniqueIndex("vehicle_link_requests_pair_uidx").on(
      table.workshopVehicleId,
      table.vehicleId,
    ),
  ],
);

export type VehicleLinkRequest = typeof vehicleLinkRequests.$inferSelect;
