import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const PUSH_NOTIFICATION_TYPES = [
  "SERVICE_REMINDER",
  "REGISTRATION_REMINDER",
  "MILEAGE_REMINDER",
  "VEHICLE_ALERT",
  "DTC_ALERT",
  "AI_ANALYSIS_COMPLETE",
  "VEHICLE_UPDATED",
  "SERVICE_RECORD_ADDED",
  "SUBSCRIPTION_EXPIRING",
  "SUBSCRIPTION_EXPIRED",
  "PAYMENT_SUCCESS",
  "PAYMENT_FAILED",
  "SECURITY_ALERT",
  "SYSTEM_NOTIFICATION",
  "MARKETING",
  "TEST",
] as const;

export type PushNotificationType = (typeof PUSH_NOTIFICATION_TYPES)[number];

export type PushPreferenceKey =
  | "service"
  | "registration"
  | "vehicle"
  | "dtc"
  | "billing"
  | "security"
  | "marketing";

export type PushPreferences = Record<PushPreferenceKey, boolean>;

export const DEFAULT_PUSH_PREFERENCES: PushPreferences = {
  service: true,
  registration: true,
  vehicle: true,
  dtc: true,
  billing: true,
  security: true,
  marketing: false,
};

/** Browser Web Push subscriptions — one row per device/endpoint. */
export const pushSubscriptions = pgTable(
  "push_subscriptions",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    endpoint: text("endpoint").notNull(),
    p256dh: text("p256dh").notNull(),
    auth: text("auth").notNull(),
    userAgent: text("user_agent"),
    deviceType: varchar("device_type", { length: 40 }),
    browser: varchar("browser", { length: 40 }),
    locale: varchar("locale", { length: 5 }),
    isActive: boolean("is_active").notNull().default(true),
    lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("push_subscriptions_endpoint_uidx").on(table.endpoint),
    index("push_subscriptions_user_id_idx").on(table.userId),
    index("push_subscriptions_active_idx").on(table.isActive),
  ],
);

/** In-app notification center records (also mirrored when push is sent). */
export const userNotifications = pgTable(
  "user_notifications",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 60 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body").notNull(),
    url: varchar("url", { length: 500 }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    pushSent: boolean("push_sent").notNull().default(false),
    emailSent: boolean("email_sent").notNull().default(false),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("user_notifications_user_id_idx").on(table.userId),
    index("user_notifications_created_at_idx").on(table.createdAt),
    index("user_notifications_unread_idx").on(table.userId, table.readAt),
  ],
);

/**
 * Stable keys prevent duplicate automatic reminders
 * e.g. service-reminder:{vehicleId}:{type}:{dueKm|dueDate}
 */
export const notificationDedupe = pgTable(
  "notification_dedupe",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dedupeKey: varchar("dedupe_key", { length: 255 }).notNull(),
    notificationId: uuid("notification_id").references(
      () => userNotifications.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("notification_dedupe_user_key_uidx").on(
      table.userId,
      table.dedupeKey,
    ),
  ],
);

export type PushSubscriptionRow = typeof pushSubscriptions.$inferSelect;
export type NewPushSubscription = typeof pushSubscriptions.$inferInsert;
export type UserNotification = typeof userNotifications.$inferSelect;
export type NewUserNotification = typeof userNotifications.$inferInsert;
