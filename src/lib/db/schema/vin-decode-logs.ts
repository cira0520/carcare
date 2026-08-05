import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  boolean,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";

/**
 * Audit log for every VIN decode attempt (success or failure).
 * Powers admin VIN lookup statistics.
 */
export const vinDecodeLogs = pgTable(
  "vin_decode_logs",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vin: varchar("vin", { length: 17 }).notNull(),
    provider: varchar("provider", { length: 40 }).notNull().default("nhtsa"),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    success: boolean("success").notNull().default(false),
    errorCode: varchar("error_code", { length: 64 }),
    make: varchar("make", { length: 80 }),
    model: varchar("model", { length: 80 }),
    year: integer("year"),
    ip: varchar("ip", { length: 64 }),
    durationMs: integer("duration_ms"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vin_decode_logs_created_at_idx").on(table.createdAt),
    index("vin_decode_logs_vin_idx").on(table.vin),
    index("vin_decode_logs_user_id_idx").on(table.userId),
    index("vin_decode_logs_success_idx").on(table.success),
  ],
);

export type VinDecodeLog = typeof vinDecodeLogs.$inferSelect;
export type NewVinDecodeLog = typeof vinDecodeLogs.$inferInsert;
