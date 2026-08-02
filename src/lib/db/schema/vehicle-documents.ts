import { randomUUID } from "crypto";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { vehicles } from "./vehicles";

export const DOCUMENT_TYPES = [
  "receipt_pdf",
  "receipt_image",
  "service_book",
  "registration",
  "technical_inspection",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export const vehicleDocuments = pgTable(
  "vehicle_documents",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 40 }).notNull(),
    title: varchar("title", { length: 160 }),
    url: text("url").notNull(),
    fileName: varchar("file_name", { length: 255 }),
    mime: varchar("mime", { length: 120 }).notNull(),
    sizeBytes: integer("size_bytes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("vehicle_documents_vehicle_id_idx").on(table.vehicleId),
    index("vehicle_documents_vehicle_type_idx").on(table.vehicleId, table.type),
  ],
);

export type VehicleDocument = typeof vehicleDocuments.$inferSelect;
