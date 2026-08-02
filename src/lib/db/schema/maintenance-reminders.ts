import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";

export const REMINDER_TYPES = [
  "oil_change",
  "registration",
  "tires",
  "service",
] as const;

export type ReminderType = (typeof REMINDER_TYPES)[number];

export const REMINDER_TRIGGERS = ["date", "mileage", "both"] as const;
export type ReminderTrigger = (typeof REMINDER_TRIGGERS)[number];

export const REMINDER_STATUSES = ["active", "completed"] as const;
export type ReminderStatus = (typeof REMINDER_STATUSES)[number];

export const REMINDER_NOTIFY_CHANNELS = [
  "email",
  "whatsapp",
  "viber",
] as const;
export type ReminderNotifyChannel = (typeof REMINDER_NOTIFY_CHANNELS)[number];

export const maintenanceReminders = pgTable(
  "maintenance_reminders",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(),
    title: varchar("title", { length: 160 }),
    triggerMode: varchar("trigger_mode", { length: 20 }).notNull().default("date"),
    dueDate: date("due_date"),
    dueKm: integer("due_km"),
    notifyDaysBefore: integer("notify_days_before").notNull().default(14),
    notifyKmBefore: integer("notify_km_before").notNull().default(500),
    /** @deprecated prefer notifyEmail — kept in sync for older rows/UI */
    emailEnabled: boolean("email_enabled").notNull().default(true),
    notifyEmail: boolean("notify_email").notNull().default(true),
    notifyWhatsapp: boolean("notify_whatsapp").notNull().default(false),
    notifyViber: boolean("notify_viber").notNull().default(false),
    lastEmailSentAt: timestamp("last_email_sent_at", { withTimezone: true }),
    lastNotifiedAt: timestamp("last_notified_at", { withTimezone: true }),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    note: text("note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("maintenance_reminders_vehicle_id_idx").on(table.vehicleId),
    index("maintenance_reminders_status_idx").on(table.status),
    index("maintenance_reminders_due_date_idx").on(table.dueDate),
  ],
);

export type MaintenanceReminder = typeof maintenanceReminders.$inferSelect;
export type NewMaintenanceReminder = typeof maintenanceReminders.$inferInsert;
