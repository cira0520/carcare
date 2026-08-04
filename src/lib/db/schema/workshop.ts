import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  numeric,
  timestamp,
  date,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const WORKSHOP_TYPES = [
  "auto_service",
  "garage",
  "electrician",
  "tire",
  "ac",
  "body_paint",
  "diesel",
  "transmission",
  "diagnostics",
  "mobile",
  "ev_hybrid",
  "other",
] as const;
export type WorkshopType = (typeof WORKSHOP_TYPES)[number];

export const WORKSHOP_ROLES = [
  "owner",
  "manager",
  "reception",
  "mechanic",
  "accountant",
] as const;
export type WorkshopRole = (typeof WORKSHOP_ROLES)[number];

export const WORKSHOP_PLANS = [
  "starter",
  "professional",
  "business",
  "enterprise",
] as const;
export type WorkshopPlan = (typeof WORKSHOP_PLANS)[number];

export const WORK_ORDER_STATUSES = [
  "scheduled",
  "open",
  "in_progress",
  "waiting_parts",
  "completed",
  "canceled",
] as const;
export type WorkOrderStatus = (typeof WORK_ORDER_STATUSES)[number];

export const WORK_ORDER_PRIORITIES = ["low", "medium", "high"] as const;
export type WorkOrderPriority = (typeof WORK_ORDER_PRIORITIES)[number];

export const workshops = pgTable(
  "workshops",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    slug: varchar("slug", { length: 80 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    type: varchar("type", { length: 40 }).notNull().default("auto_service"),
    specializations: text("specializations"),
    logoUrl: text("logo_url"),
    taxId: varchar("tax_id", { length: 40 }),
    companyNumber: varchar("company_number", { length: 40 }),
    address: varchar("address", { length: 255 }),
    city: varchar("city", { length: 120 }),
    country: varchar("country", { length: 80 }),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 255 }),
    website: varchar("website", { length: 255 }),
    hoursJson: text("hours_json"),
    description: text("description"),
    employeeCount: integer("employee_count"),
    plan: varchar("plan", { length: 40 }).notNull().default("starter"),
    stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
    stripeSubscriptionStatus: varchar("stripe_subscription_status", {
      length: 40,
    }),
    aiUsedMonth: varchar("ai_used_month", { length: 7 }),
    aiUsedCount: integer("ai_used_count").notNull().default(0),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("workshops_slug_uidx").on(table.slug),
    index("workshops_plan_idx").on(table.plan),
  ],
);

export const workshopMembers = pgTable(
  "workshop_members",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 40 }).notNull().default("mechanic"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("workshop_members_workshop_user_uidx").on(
      table.workshopId,
      table.userId,
    ),
    index("workshop_members_user_id_idx").on(table.userId),
  ],
);

export const workshopCustomers = pgTable(
  "workshop_customers",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    firstName: varchar("first_name", { length: 80 }).notNull(),
    lastName: varchar("last_name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    email: varchar("email", { length: 255 }),
    whatsappPhone: varchar("whatsapp_phone", { length: 40 }),
    viberPhone: varchar("viber_phone", { length: 40 }),
    preferredChannel: varchar("preferred_channel", { length: 20 }).default(
      "whatsapp",
    ),
    allowedChannelsJson: text("allowed_channels_json").default(
      '["whatsapp","email","viber","push","sms"]',
    ),
    marketingConsent: boolean("marketing_consent").notNull().default(false),
    transactionalConsent: boolean("transactional_consent")
      .notNull()
      .default(true),
    consentAt: timestamp("consent_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
    locale: varchar("locale", { length: 10 }).default("sr"),
    address: varchar("address", { length: 255 }),
    notes: text("notes"),
    status: varchar("status", { length: 40 }).notNull().default("active"),
    lastVisitAt: date("last_visit_at"),
    totalSpent: numeric("total_spent", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_customers_workshop_id_idx").on(table.workshopId),
    index("workshop_customers_phone_idx").on(table.workshopId, table.phone),
  ],
);

export const workshopVehicles = pgTable(
  "workshop_vehicles",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => workshopCustomers.id, { onDelete: "cascade" }),
    make: varchar("make", { length: 80 }).notNull(),
    model: varchar("model", { length: 80 }).notNull(),
    year: integer("year").notNull(),
    engine: varchar("engine", { length: 120 }),
    fuel: varchar("fuel", { length: 32 }).notNull().default("petrol"),
    transmission: varchar("transmission", { length: 32 })
      .notNull()
      .default("manual"),
    vin: varchar("vin", { length: 32 }),
    plate: varchar("plate", { length: 32 }),
    currentKm: integer("current_km").notNull().default(0),
    color: varchar("color", { length: 40 }),
    notes: text("notes"),
    linkedVehicleId: uuid("linked_vehicle_id"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_vehicles_workshop_id_idx").on(table.workshopId),
    index("workshop_vehicles_customer_id_idx").on(table.customerId),
    index("workshop_vehicles_vin_idx").on(table.workshopId, table.vin),
    index("workshop_vehicles_plate_idx").on(table.workshopId, table.plate),
  ],
);

export const workshopWorkOrders = pgTable(
  "workshop_work_orders",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    number: varchar("number", { length: 40 }).notNull(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => workshopCustomers.id, { onDelete: "cascade" }),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => workshopVehicles.id, { onDelete: "cascade" }),
    problem: text("problem").notNull(),
    priority: varchar("priority", { length: 20 }).notNull().default("medium"),
    status: varchar("status", { length: 40 }).notNull().default("scheduled"),
    assignedMemberId: uuid("assigned_member_id").references(
      () => workshopMembers.id,
      { onDelete: "set null" },
    ),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    estimatedHours: numeric("estimated_hours", { precision: 6, scale: 2 }),
    notes: text("notes"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("workshop_work_orders_workshop_number_uidx").on(
      table.workshopId,
      table.number,
    ),
    index("workshop_work_orders_workshop_status_idx").on(
      table.workshopId,
      table.status,
    ),
    index("workshop_work_orders_scheduled_idx").on(
      table.workshopId,
      table.scheduledAt,
    ),
  ],
);

export const workshopServiceRecords = pgTable(
  "workshop_service_records",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    workOrderId: uuid("work_order_id").references(() => workshopWorkOrders.id, {
      onDelete: "set null",
    }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => workshopCustomers.id, { onDelete: "cascade" }),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => workshopVehicles.id, { onDelete: "cascade" }),
    servedAt: date("served_at").notNull(),
    odometerKm: integer("odometer_km"),
    diagnosis: text("diagnosis"),
    workDone: text("work_done"),
    partsJson: text("parts_json"),
    photoUrlsJson: text("photo_urls_json"),
    laborCost: numeric("labor_cost", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    partsCost: numeric("parts_cost", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    totalCost: numeric("total_cost", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    currency: varchar("currency", { length: 3 }).notNull().default("EUR"),
    mechanicMemberId: uuid("mechanic_member_id").references(
      () => workshopMembers.id,
      { onDelete: "set null" },
    ),
    notes: text("notes"),
    shareToken: varchar("share_token", { length: 40 }),
    /** Owner-timeline record created when the vehicle is linked and approved. */
    publishedServiceRecordId: uuid("published_service_record_id"),
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_service_records_workshop_id_idx").on(table.workshopId),
    index("workshop_service_records_vehicle_id_idx").on(table.vehicleId),
    uniqueIndex("workshop_service_records_share_token_uidx").on(
      table.shareToken,
    ),
  ],
);

export const workshopMedia = pgTable(
  "workshop_media",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 20 }).notNull().default("photo"),
    url: text("url").notNull(),
    caption: varchar("caption", { length: 160 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("workshop_media_workshop_id_idx").on(table.workshopId)],
);

export const workshopAuditLogs = pgTable(
  "workshop_audit_logs",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    actorUserId: uuid("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    action: varchar("action", { length: 80 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }),
    entityId: varchar("entity_id", { length: 80 }),
    metaJson: text("meta_json"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("workshop_audit_logs_workshop_id_idx").on(table.workshopId),
  ],
);

export const workshopReviews = pgTable(
  "workshop_reviews",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    workshopId: uuid("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    published: boolean("published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("workshop_reviews_workshop_id_idx").on(table.workshopId)],
);

export type Workshop = typeof workshops.$inferSelect;
export type WorkshopMember = typeof workshopMembers.$inferSelect;
export type WorkshopCustomer = typeof workshopCustomers.$inferSelect;
export type WorkshopVehicle = typeof workshopVehicles.$inferSelect;
export type WorkshopWorkOrder = typeof workshopWorkOrders.$inferSelect;
export type WorkshopServiceRecord = typeof workshopServiceRecords.$inferSelect;
export type WorkshopMedia = typeof workshopMedia.$inferSelect;
export type WorkshopAuditLog = typeof workshopAuditLogs.$inferSelect;
export type WorkshopReview = typeof workshopReviews.$inferSelect;
