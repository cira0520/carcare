import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  numeric,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";

export const EXPENSE_CATEGORIES = [
  "fuel",
  "service",
  "parts",
  "registration",
  "insurance",
  "tires",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const CURRENCIES = ["EUR", "USD", "RSD"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];

export const expenses = pgTable(
  "expenses",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    spentAt: date("spent_at").notNull(),
    category: varchar("category", { length: 40 }).notNull().default("fuel"),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 3 }).notNull().default("EUR"),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("expenses_vehicle_id_idx").on(table.vehicleId),
    index("expenses_vehicle_date_idx").on(table.vehicleId, table.spentAt),
  ],
);

export type Expense = typeof expenses.$inferSelect;
export type NewExpense = typeof expenses.$inferInsert;
