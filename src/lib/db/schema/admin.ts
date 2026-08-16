import { randomUUID } from "crypto";
import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const ADMIN_ROLES = [
  "super_admin",
  "platform_admin",
  "finance_admin",
  "support_admin",
  "developer_admin",
] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const USER_ACCOUNT_STATUSES = [
  "active",
  "suspended",
  "pending_verification",
  "deleted",
] as const;
export type UserAccountStatus = (typeof USER_ACCOUNT_STATUSES)[number];

export const TICKET_STATUSES = [
  "open",
  "in_progress",
  "resolved",
  "closed",
] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const platformAdmins = pgTable(
  "platform_admins",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    email: varchar("email", { length: 255 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    name: varchar("name", { length: 120 }),
    role: varchar("role", { length: 40 }).notNull().default("super_admin"),
    totpSecret: text("totp_secret"),
    totpEnabled: boolean("totp_enabled").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("platform_admins_email_uidx").on(table.email)],
);

export const platformAdminSessions = pgTable(
  "platform_admin_sessions",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    adminId: uuid("admin_id")
      .notNull()
      .references(() => platformAdmins.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    ip: varchar("ip", { length: 64 }),
    userAgent: text("user_agent"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("platform_admin_sessions_admin_idx").on(table.adminId),
    index("platform_admin_sessions_token_idx").on(table.tokenHash),
  ],
);

/** Short-lived single-use tickets for WebView → cookie session exchange. */
export const platformAdminBootstrapTickets = pgTable(
  "platform_admin_bootstrap_tickets",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    adminId: uuid("admin_id")
      .notNull()
      .references(() => platformAdmins.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    locale: varchar("locale", { length: 5 }).notNull().default("en"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    usedAt: timestamp("used_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("platform_admin_bootstrap_tickets_hash_uidx").on(
      table.tokenHash,
    ),
    index("platform_admin_bootstrap_tickets_admin_idx").on(table.adminId),
  ],
);

export const platformAdminLoginAttempts = pgTable(
  "platform_admin_login_attempts",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    email: varchar("email", { length: 255 }).notNull(),
    ip: varchar("ip", { length: 64 }).notNull(),
    success: boolean("success").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("platform_admin_login_attempts_email_idx").on(
      table.email,
      table.createdAt,
    ),
    index("platform_admin_login_attempts_ip_idx").on(table.ip, table.createdAt),
  ],
);

export const platformAuditLogs = pgTable(
  "platform_audit_logs",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    adminId: uuid("admin_id").references(() => platformAdmins.id, {
      onDelete: "set null",
    }),
    action: varchar("action", { length: 80 }).notNull(),
    entityType: varchar("entity_type", { length: 60 }),
    entityId: varchar("entity_id", { length: 80 }),
    metaJson: text("meta_json"),
    ip: varchar("ip", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("platform_audit_logs_created_idx").on(table.createdAt),
    index("platform_audit_logs_admin_idx").on(table.adminId),
  ],
);

export const supportTickets = pgTable(
  "support_tickets",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    workshopId: uuid("workshop_id"),
    createdByAdminId: uuid("created_by_admin_id").references(
      () => platformAdmins.id,
      { onDelete: "set null" },
    ),
    subject: varchar("subject", { length: 200 }).notNull(),
    category: varchar("category", { length: 40 }).notNull().default("general"),
    status: varchar("status", { length: 20 }).notNull().default("open"),
    priority: varchar("priority", { length: 20 }).notNull().default("normal"),
    requesterEmail: varchar("requester_email", { length: 255 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    closedAt: timestamp("closed_at", { withTimezone: true }),
  },
  (table) => [
    index("support_tickets_status_idx").on(table.status),
    index("support_tickets_created_idx").on(table.createdAt),
  ],
);

export const supportTicketMessages = pgTable(
  "support_ticket_messages",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    ticketId: uuid("ticket_id")
      .notNull()
      .references(() => supportTickets.id, { onDelete: "cascade" }),
    authorType: varchar("author_type", { length: 20 }).notNull(),
    authorId: uuid("author_id"),
    body: text("body").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("support_ticket_messages_ticket_idx").on(table.ticketId),
  ],
);

export const cmsPages = pgTable(
  "cms_pages",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    slug: varchar("slug", { length: 120 }).notNull(),
    locale: varchar("locale", { length: 5 }).notNull().default("en"),
    title: varchar("title", { length: 200 }).notNull(),
    body: text("body").notNull().default(""),
    status: varchar("status", { length: 20 }).notNull().default("draft"),
    updatedByAdminId: uuid("updated_by_admin_id").references(
      () => platformAdmins.id,
      { onDelete: "set null" },
    ),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("cms_pages_slug_locale_uidx").on(table.slug, table.locale),
  ],
);

export const platformSettings = pgTable("platform_settings", {
  key: varchar("key", { length: 80 }).primaryKey(),
  valueJson: text("value_json").notNull().default("{}"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedByAdminId: uuid("updated_by_admin_id").references(
    () => platformAdmins.id,
    { onDelete: "set null" },
  ),
});

export type PlatformAdmin = typeof platformAdmins.$inferSelect;
export type PlatformAdminSession = typeof platformAdminSessions.$inferSelect;
export type PlatformAuditLog = typeof platformAuditLogs.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type CmsPage = typeof cmsPages.$inferSelect;
