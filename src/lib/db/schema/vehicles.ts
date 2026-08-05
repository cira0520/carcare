import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const vehicles = pgTable(
  "vehicles",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    make: varchar("make", { length: 80 }).notNull(),
    model: varchar("model", { length: 80 }).notNull(),
    year: integer("year").notNull(),
    manufacturer: varchar("manufacturer", { length: 120 }),
    engine: varchar("engine", { length: 120 }),
    cylinders: integer("cylinders"),
    bodyType: varchar("body_type", { length: 40 }),
    fuel: varchar("fuel", { length: 32 }).notNull().default("petrol"),
    transmission: varchar("transmission", { length: 32 })
      .notNull()
      .default("manual"),
    driveType: varchar("drive_type", { length: 40 }),
    powerHp: integer("power_hp"),
    vin: varchar("vin", { length: 32 }),
    currentKm: integer("current_km").notNull().default(0),
    photoUrl: text("photo_url"),
    passportToken: varchar("passport_token", { length: 40 }),
    passportEnabled: boolean("passport_enabled").notNull().default(false),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vehicles_user_id_idx").on(table.userId),
    index("vehicles_user_active_idx").on(table.userId, table.archivedAt),
    uniqueIndex("vehicles_passport_token_uidx").on(table.passportToken),
  ],
);

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
