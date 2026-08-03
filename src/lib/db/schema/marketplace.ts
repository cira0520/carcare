import { randomUUID } from "crypto";
import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  numeric,
  jsonb,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./users";
import { vehicles } from "./vehicles";

/** Public seller identity (private owner or dealer staff). */
export const sellerProfiles = pgTable(
  "seller_profiles",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    displayName: varchar("display_name", { length: 120 }).notNull(),
    bio: text("bio"),
    city: varchar("city", { length: 80 }),
    country: varchar("country", { length: 80 }),
    phone: varchar("phone", { length: 40 }),
    avatarUrl: text("avatar_url"),
    verified: boolean("verified").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("seller_profiles_user_id_uidx").on(t.userId),
    index("seller_profiles_city_idx").on(t.city),
  ],
);

/** Business / dealer organization. */
export const dealerAccounts = pgTable(
  "dealer_accounts",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    ownerUserId: uuid("owner_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    companyName: varchar("company_name", { length: 160 }).notNull(),
    legalName: varchar("legal_name", { length: 160 }),
    taxId: varchar("tax_id", { length: 64 }),
    city: varchar("city", { length: 80 }),
    country: varchar("country", { length: 80 }),
    phone: varchar("phone", { length: 40 }),
    website: text("website"),
    logoUrl: text("logo_url"),
    verifiedBadge: boolean("verified_badge").notNull().default(false),
    plan: varchar("plan", { length: 32 }).notNull().default("dealer"),
    status: varchar("status", { length: 32 }).notNull().default("active"),
    stripeCustomerId: varchar("stripe_customer_id", { length: 120 }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 120 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("dealer_accounts_owner_idx").on(t.ownerUserId),
    index("dealer_accounts_status_idx").on(t.status),
  ],
);

export const dealerMembers = pgTable(
  "dealer_members",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    dealerId: uuid("dealer_id")
      .notNull()
      .references(() => dealerAccounts.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: varchar("role", { length: 32 }).notNull().default("staff"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("dealer_members_dealer_user_uidx").on(t.dealerId, t.userId),
    index("dealer_members_user_idx").on(t.userId),
  ],
);

/**
 * Marketplace-facing vehicle profile snapshot / enrichment
 * linked to an owned CarCare vehicle.
 */
export const vehicleProfiles = pgTable(
  "vehicle_profiles",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    ownersCount: integer("owners_count").notNull().default(1),
    accidentReported: boolean("accident_reported").notNull().default(false),
    accidentNotes: text("accident_notes"),
    ownershipNotes: text("ownership_notes"),
    healthSummary: text("health_summary"),
    aiHealthAnalysis: text("ai_health_analysis"),
    knownIssuesSummary: text("known_issues_summary"),
    futureMaintenanceSummary: text("future_maintenance_summary"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [uniqueIndex("vehicle_profiles_vehicle_uidx").on(t.vehicleId)],
);

export const vehicleScores = pgTable(
  "vehicle_scores",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    totalScore: integer("total_score").notNull().default(0),
    maintenanceScore: integer("maintenance_score").notNull().default(0),
    historyScore: integer("history_score").notNull().default(0),
    mileageScore: integer("mileage_score").notNull().default(0),
    dtcScore: integer("dtc_score").notNull().default(0),
    ownershipScore: integer("ownership_score").notNull().default(0),
    reasonsJson: jsonb("reasons_json")
      .$type<Array<{ type: "plus" | "minus"; text: string; weight?: number }>>()
      .notNull()
      .default([]),
    computedAt: timestamp("computed_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("vehicle_scores_vehicle_uidx").on(t.vehicleId),
    index("vehicle_scores_total_idx").on(t.totalScore),
  ],
);

export const verificationReports = pgTable(
  "verification_reports",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    scoreId: uuid("score_id").references(() => vehicleScores.id, {
      onDelete: "set null",
    }),
    status: varchar("status", { length: 32 }).notNull().default("draft"),
    summary: text("summary"),
    serviceHistorySummary: text("service_history_summary"),
    reportJson: jsonb("report_json").$type<Record<string, unknown>>(),
    generatedAt: timestamp("generated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("verification_reports_vehicle_idx").on(t.vehicleId),
    index("verification_reports_status_idx").on(t.status),
  ],
);

export const LISTING_STATUSES = [
  "draft",
  "published",
  "reserved",
  "sold",
  "archived",
] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

/** Trust ladder: basic → verified → certified */
export const LISTING_TRUST_TIERS = ["basic", "verified", "certified"] as const;
export type ListingTrustTier = (typeof LISTING_TRUST_TIERS)[number];

export const marketplaceListings = pgTable(
  "marketplace_listings",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    vehicleId: uuid("vehicle_id")
      .notNull()
      .references(() => vehicles.id, { onDelete: "cascade" }),
    sellerUserId: uuid("seller_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    sellerProfileId: uuid("seller_profile_id").references(() => sellerProfiles.id, {
      onDelete: "set null",
    }),
    dealerId: uuid("dealer_id").references(() => dealerAccounts.id, {
      onDelete: "set null",
    }),
    slug: varchar("slug", { length: 160 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    aiDescription: text("ai_description"),
    make: varchar("make", { length: 80 }).notNull(),
    model: varchar("model", { length: 80 }).notNull(),
    year: integer("year").notNull(),
    engine: varchar("engine", { length: 120 }),
    transmission: varchar("transmission", { length: 32 }).notNull(),
    fuel: varchar("fuel", { length: 32 }).notNull(),
    mileageKm: integer("mileage_km").notNull(),
    locationCity: varchar("location_city", { length: 80 }),
    locationCountry: varchar("location_country", { length: 80 }),
    priceAmount: numeric("price_amount", { precision: 12, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 8 }).notNull().default("EUR"),
    status: varchar("status", { length: 32 }).notNull().default("draft"),
    /** basic | verified | certified */
    trustTier: varchar("trust_tier", { length: 32 }).notNull().default("basic"),
    verifiedBadge: boolean("verified_badge").notNull().default(false),
    certifiedBadge: boolean("certified_badge").notNull().default(false),
    vehicleScore: integer("vehicle_score"),
    maintenanceScore: integer("maintenance_score"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    viewCount: integer("view_count").notNull().default(0),
    favoriteCount: integer("favorite_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("marketplace_listings_slug_uidx").on(t.slug),
    index("marketplace_listings_status_idx").on(t.status),
    index("marketplace_listings_trust_tier_idx").on(t.trustTier),
    index("marketplace_listings_seller_idx").on(t.sellerUserId),
    index("marketplace_listings_dealer_idx").on(t.dealerId),
    index("marketplace_listings_make_model_idx").on(t.make, t.model),
    index("marketplace_listings_price_idx").on(t.priceAmount),
    index("marketplace_listings_year_idx").on(t.year),
    index("marketplace_listings_mileage_idx").on(t.mileageKm),
    index("marketplace_listings_score_idx").on(t.vehicleScore),
    index("marketplace_listings_verified_idx").on(t.verifiedBadge),
    index("marketplace_listings_certified_idx").on(t.certifiedBadge),
    uniqueIndex("marketplace_listings_vehicle_active_uidx")
      .on(t.vehicleId)
      .where(sql`${t.status} in ('draft', 'published', 'reserved')`),
  ],
);

export const listingPhotos = pgTable(
  "listing_photos",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => marketplaceListings.id, { onDelete: "cascade" }),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isCover: boolean("is_cover").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [index("listing_photos_listing_idx").on(t.listingId, t.sortOrder)],
);

export const listingFavorites = pgTable(
  "listing_favorites",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => marketplaceListings.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    uniqueIndex("listing_favorites_user_listing_uidx").on(t.userId, t.listingId),
    index("listing_favorites_listing_idx").on(t.listingId),
  ],
);

export const marketplaceMessages = pgTable(
  "marketplace_messages",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    listingId: uuid("listing_id")
      .notNull()
      .references(() => marketplaceListings.id, { onDelete: "cascade" }),
    fromUserId: uuid("from_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    toUserId: uuid("to_user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("marketplace_messages_listing_idx").on(t.listingId),
    index("marketplace_messages_to_user_idx").on(t.toUserId),
  ],
);

/** Marketplace-specific subscription / entitlement ledger (complements users.plan). */
export const marketplaceSubscriptions = pgTable(
  "marketplace_subscriptions",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    dealerId: uuid("dealer_id").references(() => dealerAccounts.id, {
      onDelete: "set null",
    }),
    plan: varchar("plan", { length: 32 }).notNull(),
    status: varchar("status", { length: 32 }).notNull().default("active"),
    currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
    stripeSubscriptionId: varchar("stripe_subscription_id", { length: 120 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("marketplace_subscriptions_user_idx").on(t.userId),
    index("marketplace_subscriptions_plan_idx").on(t.plan, t.status),
  ],
);

export const marketplacePayments = pgTable(
  "marketplace_payments",
  {
    id: uuid("id")
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subscriptionId: uuid("subscription_id").references(
      () => marketplaceSubscriptions.id,
      { onDelete: "set null" },
    ),
    amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
    currency: varchar("currency", { length: 8 }).notNull().default("EUR"),
    provider: varchar("provider", { length: 32 }).notNull().default("stripe"),
    providerPaymentId: varchar("provider_payment_id", { length: 160 }),
    status: varchar("status", { length: 32 }).notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (t) => [
    index("marketplace_payments_user_idx").on(t.userId),
    index("marketplace_payments_status_idx").on(t.status),
  ],
);

export type SellerProfile = typeof sellerProfiles.$inferSelect;
export type DealerAccount = typeof dealerAccounts.$inferSelect;
export type VehicleProfile = typeof vehicleProfiles.$inferSelect;
export type VehicleScore = typeof vehicleScores.$inferSelect;
export type MarketplaceListing = typeof marketplaceListings.$inferSelect;
export type ListingPhoto = typeof listingPhotos.$inferSelect;
