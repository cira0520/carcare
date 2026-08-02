import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import {
  workshops,
  workshopCustomers,
  workshopVehicles,
  workshopWorkOrders,
} from "./workshop";

export const COMM_CHANNELS = [
  "email",
  "whatsapp",
  "viber",
  "push",
  "sms",
] as const;
export type CommChannel = (typeof COMM_CHANNELS)[number];

export const COMM_MESSAGE_STATUSES = [
  "pending",
  "queued",
  "scheduled",
  "sending",
  "sent",
  "delivered",
  "read",
  "failed",
  "canceled",
] as const;
export type CommMessageStatus = (typeof COMM_MESSAGE_STATUSES)[number];

export const COMM_TRIGGER_KEYS = [
  "vehicle_received",
  "diagnostics_done",
  "approval_needed",
  "quote_sent",
  "repair_completed",
  "ready_for_pickup",
  "appointment_scheduled",
  "appointment_changed",
  "appointment_canceled",
  "reminder_minor_service",
  "reminder_major_service",
  "reminder_registration",
  "reminder_insurance",
  "reminder_oil",
  "reminder_filters",
  "reminder_brakes",
  "reminder_timing_belt",
  "reminder_battery",
  "reminder_ac",
  "reminder_custom",
  "manual",
] as const;
export type CommTriggerKey = (typeof COMM_TRIGGER_KEYS)[number];

export const DEFAULT_CHANNEL_PRIORITY: CommChannel[] = [
  "whatsapp",
  "email",
  "viber",
  "push",
  "sms",
];

export const workshopCommSettings = pgTable(
  "workshop_comm_settings",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    defaultChannel: varchar("default_channel", { length: 20 })
      .notNull()
      .default("whatsapp"),
    channelPriorityJson: text("channel_priority_json")
      .notNull()
      .default('["whatsapp","email","viber","push","sms"]'),
    quietHoursStart: varchar("quiet_hours_start", { length: 5 }),
    quietHoursEnd: varchar("quiet_hours_end", { length: 5 }),
    timezone: varchar("timezone", { length: 64 })
      .notNull()
      .default("Europe/Belgrade"),
    signature: text("signature"),
    logoUrl: text("logo_url"),
    displayName: varchar("display_name", { length: 160 }),
    autoRepliesEnabled: boolean("auto_replies_enabled").notNull().default(false),
    autoRepliesJson: text("auto_replies_json"),
    enabledTriggersJson: text("enabled_triggers_json"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("workshop_comm_settings_workshop_uidx").on(table.workshopId),
  ],
);

export const workshopMessageTemplates = pgTable(
  "workshop_message_templates",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(),
    triggerKey: varchar("trigger_key", { length: 80 }),
    channel: varchar("channel", { length: 20 }),
    subject: varchar("subject", { length: 255 }),
    body: text("body").notNull(),
    locale: varchar("locale", { length: 10 }).notNull().default("sr"),
    isSystem: boolean("is_system").notNull().default(false),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_message_templates_workshop_idx").on(table.workshopId),
    index("workshop_message_templates_trigger_idx").on(
      table.workshopId,
      table.triggerKey,
    ),
  ],
);

export const workshopMessages = pgTable(
  "workshop_messages",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id").references(() => workshopCustomers.id, {
      onDelete: "set null",
    }),
    vehicleId: uuid("vehicle_id").references(() => workshopVehicles.id, {
      onDelete: "set null",
    }),
    workOrderId: uuid("work_order_id").references(() => workshopWorkOrders.id, {
      onDelete: "set null",
    }),
    templateId: uuid("template_id").references(
      () => workshopMessageTemplates.id,
      { onDelete: "set null" },
    ),
    triggerKey: varchar("trigger_key", { length: 80 }),
    direction: varchar("direction", { length: 10 }).notNull().default("outbound"),
    channel: varchar("channel", { length: 20 }).notNull(),
    requestedChannel: varchar("requested_channel", { length: 20 }),
    toAddress: varchar("to_address", { length: 255 }),
    subject: varchar("subject", { length: 255 }),
    body: text("body").notNull(),
    locale: varchar("locale", { length: 10 }),
    status: varchar("status", { length: 20 }).notNull().default("pending"),
    error: text("error"),
    provider: varchar("provider", { length: 40 }),
    providerMessageId: varchar("provider_message_id", { length: 255 }),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    deliveredAt: timestamp("delivered_at", { withTimezone: true }),
    readAt: timestamp("read_at", { withTimezone: true }),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    batchId: uuid("batch_id"),
    isMarketing: boolean("is_marketing").notNull().default(false),
    metaJson: text("meta_json"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_messages_workshop_idx").on(table.workshopId),
    index("workshop_messages_status_idx").on(table.workshopId, table.status),
    index("workshop_messages_customer_idx").on(table.customerId),
    index("workshop_messages_scheduled_idx").on(
      table.workshopId,
      table.scheduledAt,
    ),
    index("workshop_messages_batch_idx").on(table.batchId),
  ],
);

export const workshopMessageAttempts = pgTable(
  "workshop_message_attempts",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    messageId: uuid("message_id")
      .notNull()
      .references(() => workshopMessages.id, { onDelete: "cascade" }),
    channel: varchar("channel", { length: 20 }).notNull(),
    status: varchar("status", { length: 20 }).notNull(),
    error: text("error"),
    provider: varchar("provider", { length: 40 }),
    providerMessageId: varchar("provider_message_id", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_message_attempts_message_idx").on(table.messageId),
  ],
);

export type WorkshopCommSettings = typeof workshopCommSettings.$inferSelect;
export type WorkshopMessageTemplate =
  typeof workshopMessageTemplates.$inferSelect;
export type WorkshopMessage = typeof workshopMessages.$inferSelect;
export type WorkshopMessageAttempt =
  typeof workshopMessageAttempts.$inferSelect;
