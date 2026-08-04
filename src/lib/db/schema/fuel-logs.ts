import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  numeric,
  boolean,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";

export { CURRENCIES, type CurrencyCode } from "@/lib/db/constants/expenses";
export {
  FUEL_LOG_TYPES,
  type FuelLogType,
} from "@/lib/db/constants/fuel-logs";

export const fuelLogs = pgTable(
  "fuel_logs",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    filledAt: date("filled_at").notNull(),
    odometerKm: integer("odometer_km").notNull(),
    liters: numeric("liters", { precision: 8, scale: 2 }).notNull(),
    pricePerLiter: numeric("price_per_liter", { precision: 8, scale: 3 }),
    totalCost: numeric("total_cost", { precision: 12, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("EUR"),
    fuelType: varchar("fuel_type", { length: 24 }).notNull().default("diesel"),
    /** Full tanks bound a consumption window; partial fills only add liters. */
    isFullTank: boolean("is_full_tank").notNull().default(true),
    /** Odometer reset or missed fill-ups — excluded from consumption maths. */
    missedFillUp: boolean("missed_fill_up").notNull().default(false),
    station: varchar("station", { length: 120 }),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("fuel_logs_vehicle_id_idx").on(table.vehicleId),
    index("fuel_logs_vehicle_odo_idx").on(table.vehicleId, table.odometerKm),
    index("fuel_logs_vehicle_date_idx").on(table.vehicleId, table.filledAt),
  ],
);

export type FuelLog = typeof fuelLogs.$inferSelect;
export type NewFuelLog = typeof fuelLogs.$inferInsert;
