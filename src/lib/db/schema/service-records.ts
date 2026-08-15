import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  numeric,
  timestamp,
  date,
  index,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";

export {
  SERVICE_TYPES,
  VERIFICATION_STATUSES,
  type ServiceType,
  type VerificationStatus,
} from "@/lib/db/constants/service-records";

export const serviceRecords = pgTable(
  "service_records",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    servedAt: date("served_at").notNull(),
    odometerKm: integer("odometer_km"),
    type: varchar("type", { length: 40 }).notNull().default("small_service"),
    title: varchar("title", { length: 160 }).notNull(),
    notes: text("notes"),
    workshop: varchar("workshop", { length: 160 }),
    costTotal: numeric("cost_total", { precision: 12, scale: 2 }),
    currency: varchar("currency", { length: 3 }).notNull().default("EUR"),
    verificationStatus: varchar("verification_status", { length: 32 })
      .notNull()
      .default("owner"),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    /** SHA-256 integrity hash for workshop-verified / locked records. */
    contentHash: varchar("content_hash", { length: 64 }),
    /** When set, silent edits are blocked — corrections go through audit. */
    lockedAt: timestamp("locked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("service_records_vehicle_id_idx").on(table.vehicleId),
    index("service_records_vehicle_date_idx").on(
      table.vehicleId,
      table.servedAt,
    ),
    index("service_records_verification_idx").on(
      table.vehicleId,
      table.verificationStatus,
    ),
  ],
);

export const serviceParts = pgTable(
  "service_parts",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    serviceRecordId: uuid("service_record_id")
      .notNull()
      .references(() => serviceRecords.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 160 }).notNull(),
    partNumber: varchar("part_number", { length: 80 }),
    quantity: numeric("quantity", { precision: 10, scale: 2 })
      .notNull()
      .default("1"),
    unitCost: numeric("unit_cost", { precision: 12, scale: 2 }),
  },
  (table) => [
    index("service_parts_service_id_idx").on(table.serviceRecordId),
  ],
);

export const serviceAttachments = pgTable(
  "service_attachments",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    serviceRecordId: uuid("service_record_id")
      .notNull()
      .references(() => serviceRecords.id, { onDelete: "cascade" }),
    kind: varchar("kind", { length: 16 }).notNull(), // image | pdf
    url: text("url").notNull(),
    fileName: varchar("file_name", { length: 255 }),
    mime: varchar("mime", { length: 120 }),
    sizeBytes: integer("size_bytes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("service_attachments_service_id_idx").on(table.serviceRecordId),
  ],
);

export type ServiceRecord = typeof serviceRecords.$inferSelect;
export type ServicePart = typeof serviceParts.$inferSelect;
export type ServiceAttachment = typeof serviceAttachments.$inferSelect;
