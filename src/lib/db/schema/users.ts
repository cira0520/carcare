import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  uniqueIndex,
  boolean,
  jsonb,
} from "drizzle-orm/pg-core";
import type { PushPreferences } from "./push-notifications";

export const USER_PLANS = ["free", "premium", "pro"] as const;
export type UserPlan = (typeof USER_PLANS)[number];

export const users = pgTable(
  "users",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    name: varchar("name", { length: 120 }),
    locale: varchar("locale", { length: 5 }).notNull().default("en"),
    theme: varchar("theme", { length: 10 }).notNull().default("dark"),
    plan: varchar("plan", { length: 20 }).notNull().default("free"),
    /** When set (manual/NOWPayments), paid plan ends and reverts to free. */
    planExpiresAt: timestamp("plan_expires_at", { withTimezone: true }),
    /** free | manual | stripe — how the current plan was granted. */
    planSource: varchar("plan_source", { length: 20 }),
    status: varchar("status", { length: 20 }).notNull().default("active"),
    country: varchar("country", { length: 2 }),
    phone: varchar("phone", { length: 40 }),
    preferredReminderChannel: varchar("preferred_reminder_channel", {
      length: 20,
    })
      .notNull()
      .default("email"),
    notifyEmail: boolean("notify_email").notNull().default(true),
    notifyWhatsapp: boolean("notify_whatsapp").notNull().default(false),
    notifyViber: boolean("notify_viber").notNull().default(false),
    /** Master switch for browser Web Push (requires active device subscriptions). */
    notifyPush: boolean("notify_push").notNull().default(true),
    /** Category preferences for push / in-app alerts. */
    pushPreferences: jsonb("push_preferences").$type<PushPreferences>(),
    lastActiveAt: timestamp("last_active_at", { withTimezone: true }),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
    stripeSubscriptionStatus: varchar("stripe_subscription_status", {
      length: 40,
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("users_email_uidx").on(table.email),
    uniqueIndex("users_stripe_customer_id_uidx").on(table.stripeCustomerId),
  ],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
