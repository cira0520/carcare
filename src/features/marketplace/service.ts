import { createHash, randomUUID } from "crypto";
import {
  and,
  asc,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  sql,
  type SQL,
} from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  listingFavorites,
  listingPhotos,
  marketplaceListings,
  sellerProfiles,
  vehicleProfiles,
  vehicleScores,
  verificationReports,
  vehicles,
  type MarketplaceListing,
} from "@/lib/db/schema";
import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { listDocumentsForVehicle } from "@/features/documents/service";
import {
  assertCanPublishListing,
  assertCanUseListingTrustTier,
  getUserPlanRow,
} from "@/features/billing/entitlements";
import { computeVehicleScore } from "./scoring";
import {
  generateListingDescription,
  type MarketplaceAiProvider,
} from "./ai";
import {
  evaluateTierRequirements,
  normalizeListingTrustTier,
  type ListingTrustTier,
  type TierRequirementResult,
} from "./tiers";
import type { ListingSort } from "./search-params";
import { assertDealerAccess } from "./dealer";
import { syncMarketplaceSubscription } from "./subscriptions";
import type { ListingStatus } from "@/lib/db/schema/marketplace";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

async function uniqueSlug(base: string): Promise<string> {
  const db = await getDb();
  let candidate = base || "vehicle";
  for (let i = 0; i < 8; i++) {
    const rows = await db
      .select({ id: marketplaceListings.id })
      .from(marketplaceListings)
      .where(eq(marketplaceListings.slug, candidate))
      .limit(1);
    if (!rows[0]) return candidate;
    candidate = `${base}-${createHash("sha1")
      .update(`${base}-${i}-${Date.now()}`)
      .digest("hex")
      .slice(0, 6)}`;
  }
  return `${base}-${randomUUID().slice(0, 8)}`;
}

export async function ensureSellerProfile(userId: string, displayName: string) {
  const db = await getDb();
  const existing = await db
    .select()
    .from(sellerProfiles)
    .where(eq(sellerProfiles.userId, userId))
    .limit(1);
  if (existing[0]) return existing[0];
  const rows = await db
    .insert(sellerProfiles)
    .values({
      userId,
      displayName: displayName || "Seller",
    })
    .returning();
  return rows[0]!;
}

export async function recomputeAndStoreScore(
  userId: string,
  vehicleId: string,
  locale = "en",
  profileExtras?: {
    ownersCount?: number;
    accidentReported?: boolean;
  },
) {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const [services, faults, documents] = await Promise.all([
    listServicesForVehicle(userId, vehicleId),
    listFaultsForVehicle(userId, vehicleId),
    listDocumentsForVehicle(userId, vehicleId),
  ]);

  const db = await getDb();
  let profile = (
    await db
      .select()
      .from(vehicleProfiles)
      .where(eq(vehicleProfiles.vehicleId, vehicleId))
      .limit(1)
  )[0];

  if (!profile) {
    const created = await db
      .insert(vehicleProfiles)
      .values({
        vehicleId,
        ownersCount: profileExtras?.ownersCount ?? 1,
        accidentReported: profileExtras?.accidentReported ?? false,
      })
      .returning();
    profile = created[0]!;
  } else if (profileExtras) {
    const updated = await db
      .update(vehicleProfiles)
      .set({
        ownersCount: profileExtras.ownersCount ?? profile.ownersCount,
        accidentReported:
          profileExtras.accidentReported ?? profile.accidentReported,
        updatedAt: new Date(),
      })
      .where(eq(vehicleProfiles.id, profile.id))
      .returning();
    profile = updated[0]!;
  }

  const scored = computeVehicleScore({
    vehicle,
    services: services.map((s) => ({
      type: s.type,
      title: s.title,
      servedAt: String(s.servedAt),
      odometerKm: s.odometerKm,
      verificationStatus: s.verificationStatus,
    })),
    faults: faults.map((f) => ({
      kind: f.kind,
      code: f.code,
      title: f.title,
      status: f.status,
      severity: f.severity,
    })),
    documentsCount: documents.length,
    ownersCount: profile.ownersCount,
    accidentReported: profile.accidentReported,
    locale,
  });

  const existingScore = (
    await db
      .select()
      .from(vehicleScores)
      .where(eq(vehicleScores.vehicleId, vehicleId))
      .limit(1)
  )[0];

  const scoreRow = existingScore
    ? (
        await db
          .update(vehicleScores)
          .set({
            totalScore: scored.totalScore,
            maintenanceScore: scored.maintenanceScore,
            historyScore: scored.historyScore,
            mileageScore: scored.mileageScore,
            dtcScore: scored.dtcScore,
            ownershipScore: scored.ownershipScore,
            reasonsJson: scored.reasons,
            computedAt: new Date(),
          })
          .where(eq(vehicleScores.id, existingScore.id))
          .returning()
      )[0]!
    : (
        await db
          .insert(vehicleScores)
          .values({
            vehicleId,
            totalScore: scored.totalScore,
            maintenanceScore: scored.maintenanceScore,
            historyScore: scored.historyScore,
            mileageScore: scored.mileageScore,
            dtcScore: scored.dtcScore,
            ownershipScore: scored.ownershipScore,
            reasonsJson: scored.reasons,
          })
          .returning()
      )[0]!;

  // Auto score snapshot — not a Certified inspection report.
  const existingReport = (
    await db
      .select()
      .from(verificationReports)
      .where(eq(verificationReports.vehicleId, vehicleId))
      .limit(1)
  )[0];

  const reportPayload = {
    scoreId: scoreRow.id,
    status:
      existingReport?.status === "certified"
        ? "certified"
        : ("score_snapshot" as const),
    summary:
      locale === "sr"
        ? `CarCare ocena ${scored.totalScore}/100`
        : `CarCare score ${scored.totalScore}/100`,
    serviceHistorySummary: scored.serviceHistorySummary,
    reportJson: {
      kind: "score_snapshot",
      reasons: scored.reasons,
      breakdown: {
        maintenance: scored.maintenanceScore,
        history: scored.historyScore,
        mileage: scored.mileageScore,
        dtc: scored.dtcScore,
        ownership: scored.ownershipScore,
      },
    },
    generatedAt: new Date(),
  };

  if (existingReport) {
    await db
      .update(verificationReports)
      .set(reportPayload)
      .where(eq(verificationReports.id, existingReport.id));
  } else {
    await db.insert(verificationReports).values({
      vehicleId,
      ...reportPayload,
    });
  }

  return { score: scoreRow, scored, profile, vehicle, services, faults };
}

export type CreateListingInput = {
  vehicleId: string;
  priceAmount: string | number;
  currency?: string;
  locationCity?: string;
  locationCountry?: string;
  description?: string;
  photoUrls?: string[];
  publish?: boolean;
  /** Requested trust tier — gated by plan + vehicle evidence. */
  trustTier?: ListingTrustTier | string;
  /** Seller confirms a diagnostic scan was done (may be clean). */
  diagnosticsCaptured?: boolean;
  ownersCount?: number;
  accidentReported?: boolean;
  locale?: string;
  dealerId?: string | null;
};

export class TierRequirementsError extends Error {
  missing: string[];
  hints: string[];
  tier: ListingTrustTier;

  constructor(tier: ListingTrustTier, missing: string[], hints: string[]) {
    super("TIER_REQUIREMENTS");
    this.name = "TierRequirementsError";
    this.tier = tier;
    this.missing = missing;
    this.hints = hints;
  }
}

/** Preview checklist for a vehicle + trust tier (no AI generation). */
export async function getTierEligibilityPreview(
  userId: string,
  vehicleId: string,
  tierInput: ListingTrustTier | string,
  opts?: { locale?: string; diagnosticsCaptured?: boolean },
): Promise<{
  tier: ListingTrustTier;
  check: TierRequirementResult;
  stats: {
    hasVin: boolean;
    serviceCount: number;
    verifiedServiceCount: number;
    documentsCount: number;
    scoreTotal: number | null;
    diagnosticsCaptured: boolean;
    hasReport: boolean;
  };
}> {
  const locale = opts?.locale || "en";
  const tier = normalizeListingTrustTier(tierInput);
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const [services, faults, documents] = await Promise.all([
    listServicesForVehicle(userId, vehicleId),
    listFaultsForVehicle(userId, vehicleId),
    listDocumentsForVehicle(userId, vehicleId),
  ]);

  const db = await getDb();
  const score = (
    await db
      .select()
      .from(vehicleScores)
      .where(eq(vehicleScores.vehicleId, vehicleId))
      .limit(1)
  )[0];
  const report = (
    await db
      .select({ id: verificationReports.id })
      .from(verificationReports)
      .where(eq(verificationReports.vehicleId, vehicleId))
      .limit(1)
  )[0];

  const verifiedServiceCount = services.filter(
    (s) => s.verificationStatus === "workshop_confirmed",
  ).length;
  const diagnosticsCaptured =
    Boolean(opts?.diagnosticsCaptured) || faults.length > 0;
  const hasVin = Boolean(vehicle.vin && String(vehicle.vin).trim().length >= 8);

  const check = evaluateTierRequirements(tier, {
    locale,
    hasVin,
    serviceCount: services.length,
    verifiedServiceCount,
    documentsCount: documents.length,
    hasScore: Boolean(score),
    scoreTotal: score?.totalScore ?? null,
    hasAiAnalysis: tier === "basic" ? true : false,
    hasVerificationReport: Boolean(report) || Boolean(score),
    activeDtcCount: faults.filter((f) => f.status === "active").length,
    diagnosticsCaptured,
  });

  // Preview: AI is generated on publish for verified+ — don't block checklist on it.
  if (tier === "verified" || tier === "certified") {
    check.hints = [
      ...check.hints,
      locale === "sr"
        ? "AI analiza se generiše pri objavi (ako plan dozvoljava)."
        : "AI analysis is generated on publish (when your plan allows).",
    ];
  }

  return {
    tier,
    check,
    stats: {
      hasVin,
      serviceCount: services.length,
      verifiedServiceCount,
      documentsCount: documents.length,
      scoreTotal: score?.totalScore ?? null,
      diagnosticsCaptured,
      hasReport: Boolean(report) || Boolean(score),
    },
  };
}

export async function updateListingStatus(
  userId: string,
  listingId: string,
  status: ListingStatus,
) {
  if (!["published", "reserved", "sold", "archived", "draft"].includes(status)) {
    throw new Error("STATUS_INVALID");
  }
  const db = await getDb();
  const listing = (
    await db
      .select()
      .from(marketplaceListings)
      .where(
        and(
          eq(marketplaceListings.id, listingId),
          eq(marketplaceListings.sellerUserId, userId),
        ),
      )
      .limit(1)
  )[0];
  if (!listing) throw new Error("LISTING_NOT_FOUND");

  const rows = await db
    .update(marketplaceListings)
    .set({
      status,
      updatedAt: new Date(),
      publishedAt:
        status === "published" && !listing.publishedAt
          ? new Date()
          : listing.publishedAt,
    })
    .where(eq(marketplaceListings.id, listing.id))
    .returning();
  return rows[0]!;
}

export async function createListingFromVehicle(
  userId: string,
  displayName: string,
  input: CreateListingInput,
  ai?: MarketplaceAiProvider,
) {
  const locale = input.locale || "en";
  const trustTier = normalizeListingTrustTier(input.trustTier);
  const { vehicle, score, scored, services, faults } =
    await recomputeAndStoreScore(userId, input.vehicleId, locale, {
      ownersCount: input.ownersCount,
      accidentReported: input.accidentReported,
    });

  const documents = await listDocumentsForVehicle(userId, input.vehicleId);
  const { entitlements } = await getUserPlanRow(userId);

  if (input.dealerId) {
    await assertDealerAccess(userId, input.dealerId);
  }

  await assertCanUseListingTrustTier(userId, trustTier);
  if (input.publish) {
    await assertCanPublishListing(userId, { excludeVehicleId: vehicle.id });
  }

  const verifiedServiceCount = services.filter(
    (s) => s.verificationStatus === "workshop_confirmed",
  ).length;

  const db = await getDb();
  const report = (
    await db
      .select({ id: verificationReports.id, status: verificationReports.status })
      .from(verificationReports)
      .where(eq(verificationReports.vehicleId, vehicle.id))
      .limit(1)
  )[0];

  // Generate AI for verified+ when plan allows (before requirement check so hasAiAnalysis is true).
  let aiDescription: string | null = null;
  const wantsAi =
    entitlements.marketplaceAi &&
    (trustTier === "verified" || trustTier === "certified");
  if (wantsAi && ai) {
    aiDescription = await ai.generateListingDescription({
      vehicle,
      score: scored.totalScore,
      reasons: scored.reasons,
      serviceSummary: scored.serviceHistorySummary,
      locale,
    });
  } else if (wantsAi) {
    aiDescription = await generateListingDescription({
      vehicle,
      score: scored.totalScore,
      reasons: scored.reasons,
      serviceSummary: scored.serviceHistorySummary,
      locale,
    });
  }

  const diagnosticsCaptured =
    Boolean(input.diagnosticsCaptured) || faults.length > 0;

  // Certified report is stamped on successful publish from the score snapshot + evidence.
  // Presence of a score snapshot is required; status "certified" is the publish outcome.
  const tierCheck = evaluateTierRequirements(trustTier, {
    locale,
    hasVin: Boolean(vehicle.vin && String(vehicle.vin).trim().length >= 8),
    serviceCount: services.length,
    verifiedServiceCount,
    documentsCount: documents.length,
    hasScore: true,
    scoreTotal: score.totalScore,
    hasAiAnalysis: Boolean(aiDescription),
    hasVerificationReport: Boolean(report),
    activeDtcCount: faults.filter((f) => f.status === "active").length,
    diagnosticsCaptured,
  });

  if (input.publish && !tierCheck.ok) {
    throw new TierRequirementsError(trustTier, tierCheck.missing, tierCheck.hints);
  }

  if (input.publish && trustTier === "certified" && report) {
    const fullReport = (
      await db
        .select()
        .from(verificationReports)
        .where(eq(verificationReports.id, report.id))
        .limit(1)
    )[0];
    const prevJson =
      fullReport?.reportJson && typeof fullReport.reportJson === "object"
        ? fullReport.reportJson
        : {};
    await db
      .update(verificationReports)
      .set({
        status: "certified",
        summary:
          locale === "sr"
            ? `CarCare Certified · ocena ${score.totalScore}/100`
            : `CarCare Certified · score ${score.totalScore}/100`,
        reportJson: {
          ...prevJson,
          kind: "certified",
          certifiedAt: new Date().toISOString(),
          score: score.totalScore,
        },
        generatedAt: new Date(),
      })
      .where(eq(verificationReports.id, report.id));
  }

  const seller = await ensureSellerProfile(userId, displayName);
  const title = `${vehicle.make} ${vehicle.model} (${vehicle.year})`;
  const slug = await uniqueSlug(
    slugify(`${vehicle.year}-${vehicle.make}-${vehicle.model}`),
  );

  const verifiedBadge =
    trustTier === "verified" || trustTier === "certified";
  const certifiedBadge = trustTier === "certified";

  // Only upsert against an active listing; sold/archived frees the vehicle for a new ad.
  const existing = await db
    .select()
    .from(marketplaceListings)
    .where(
      and(
        eq(marketplaceListings.vehicleId, vehicle.id),
        inArray(marketplaceListings.status, ["draft", "published", "reserved"]),
      ),
    )
    .limit(1);

  await syncMarketplaceSubscription(userId).catch(() => null);

  const payload = {
    title,
    description: input.description || aiDescription || null,
    aiDescription,
    make: vehicle.make,
    model: vehicle.model,
    year: vehicle.year,
    engine: vehicle.engine,
    transmission: vehicle.transmission,
    fuel: vehicle.fuel,
    mileageKm: vehicle.currentKm,
    locationCity: input.locationCity || null,
    locationCountry: input.locationCountry || null,
    priceAmount: String(input.priceAmount),
    currency: input.currency || "EUR",
    status: input.publish ? "published" : "draft",
    trustTier,
    verifiedBadge,
    certifiedBadge,
    vehicleScore: score.totalScore,
    maintenanceScore: score.maintenanceScore,
    publishedAt: input.publish ? new Date() : null,
    sellerProfileId: seller.id,
    dealerId: input.dealerId || null,
    updatedAt: new Date(),
  };

  let listing: MarketplaceListing;
  if (existing[0]) {
    const rows = await db
      .update(marketplaceListings)
      .set(payload)
      .where(eq(marketplaceListings.id, existing[0].id))
      .returning();
    listing = rows[0]!;
  } else {
    const rows = await db
      .insert(marketplaceListings)
      .values({
        vehicleId: vehicle.id,
        sellerUserId: userId,
        slug,
        ...payload,
      })
      .returning();
    listing = rows[0]!;
  }

  if (input.photoUrls?.length) {
    await db.delete(listingPhotos).where(eq(listingPhotos.listingId, listing.id));
    await db.insert(listingPhotos).values(
      input.photoUrls.map((url, i) => ({
        listingId: listing.id,
        url,
        sortOrder: i,
        isCover: i === 0,
      })),
    );
  } else if (vehicle.photoUrl) {
    const photos = await db
      .select()
      .from(listingPhotos)
      .where(eq(listingPhotos.listingId, listing.id))
      .limit(1);
    if (!photos[0]) {
      await db.insert(listingPhotos).values({
        listingId: listing.id,
        url: vehicle.photoUrl,
        sortOrder: 0,
        isCover: true,
      });
    }
  }

  return {
    listing,
    score,
    scored,
    services,
    faults,
    trustTier,
    tierCheck,
  };
}

export type ListingSearchFilters = {
  make?: string;
  model?: string;
  yearMin?: number;
  yearMax?: number;
  fuel?: string;
  transmission?: string;
  mileageMax?: number;
  priceMin?: number;
  priceMax?: number;
  /** Exact tier filter */
  trustTier?: ListingTrustTier;
  /** Minimum tier (basic < verified < certified) */
  minTrustTier?: ListingTrustTier;
  /** @deprecated prefer trustTier / minTrustTier */
  verifiedOnly?: boolean;
  scoreMin?: number;
  q?: string;
  limit?: number;
  offset?: number;
  sort?: ListingSort;
};

function buildListingSearchConditions(filters: ListingSearchFilters): SQL[] {
  const conditions: SQL[] = [eq(marketplaceListings.status, "published")];

  if (filters.make) {
    conditions.push(ilike(marketplaceListings.make, `%${filters.make}%`));
  }
  if (filters.model) {
    conditions.push(ilike(marketplaceListings.model, `%${filters.model}%`));
  }
  if (filters.yearMin != null) {
    conditions.push(gte(marketplaceListings.year, filters.yearMin));
  }
  if (filters.yearMax != null) {
    conditions.push(lte(marketplaceListings.year, filters.yearMax));
  }
  if (filters.fuel) {
    conditions.push(ilike(marketplaceListings.fuel, `%${filters.fuel}%`));
  }
  if (filters.transmission) {
    conditions.push(
      ilike(marketplaceListings.transmission, `%${filters.transmission}%`),
    );
  }
  if (filters.mileageMax != null) {
    conditions.push(lte(marketplaceListings.mileageKm, filters.mileageMax));
  }
  if (filters.priceMin != null) {
    conditions.push(
      sql`${marketplaceListings.priceAmount}::numeric >= ${filters.priceMin}`,
    );
  }
  if (filters.priceMax != null) {
    conditions.push(
      sql`${marketplaceListings.priceAmount}::numeric <= ${filters.priceMax}`,
    );
  }
  if (filters.trustTier) {
    conditions.push(eq(marketplaceListings.trustTier, filters.trustTier));
  } else if (filters.minTrustTier === "certified") {
    conditions.push(eq(marketplaceListings.trustTier, "certified"));
  } else if (filters.minTrustTier === "verified" || filters.verifiedOnly) {
    conditions.push(
      sql`${marketplaceListings.trustTier} IN ('verified', 'certified')`,
    );
  }
  if (filters.scoreMin != null) {
    conditions.push(gte(marketplaceListings.vehicleScore, filters.scoreMin));
  }
  if (filters.q) {
    conditions.push(
      sql`(
        ${marketplaceListings.title} ILIKE ${"%" + filters.q + "%"}
        OR ${marketplaceListings.description} ILIKE ${"%" + filters.q + "%"}
        OR ${marketplaceListings.make} ILIKE ${"%" + filters.q + "%"}
        OR ${marketplaceListings.model} ILIKE ${"%" + filters.q + "%"}
      )`,
    );
  }

  return conditions;
}

function listingSortOrder(sort?: ListingSearchFilters["sort"]) {
  switch (sort) {
    case "price_asc":
      return [
        asc(marketplaceListings.priceAmount),
        desc(marketplaceListings.publishedAt),
      ];
    case "price_desc":
      return [
        desc(marketplaceListings.priceAmount),
        desc(marketplaceListings.publishedAt),
      ];
    case "mileage_asc":
      return [
        asc(marketplaceListings.mileageKm),
        desc(marketplaceListings.publishedAt),
      ];
    case "year_desc":
      return [
        desc(marketplaceListings.year),
        desc(marketplaceListings.publishedAt),
      ];
    case "newest":
    default:
      return [
        desc(marketplaceListings.publishedAt),
        desc(marketplaceListings.createdAt),
      ];
  }
}

export async function countPublishedListings(
  filters: Omit<ListingSearchFilters, "limit" | "offset" | "sort">,
) {
  const db = await getDb();
  const conditions = buildListingSearchConditions(filters);
  const [row] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(marketplaceListings)
    .where(and(...conditions));
  return row?.count ?? 0;
}

export async function searchListings(filters: ListingSearchFilters) {
  const db = await getDb();
  const conditions = buildListingSearchConditions(filters);

  const limit = Math.min(filters.limit ?? 24, 60);
  const offset = filters.offset ?? 0;

  const rows = await db
    .select()
    .from(marketplaceListings)
    .where(and(...conditions))
    .orderBy(...listingSortOrder(filters.sort))
    .limit(limit)
    .offset(offset);

  const withPhotos = await Promise.all(
    rows.map(async (listing: MarketplaceListing) => {
      const photos = await db
        .select()
        .from(listingPhotos)
        .where(eq(listingPhotos.listingId, listing.id))
        .orderBy(asc(listingPhotos.sortOrder));
      return { listing, photos };
    }),
  );

  return withPhotos;
}

export async function findListingBySlug(slug: string) {
  const db = await getDb();
  return (
    (
      await db
        .select()
        .from(marketplaceListings)
        .where(eq(marketplaceListings.slug, slug))
        .limit(1)
    )[0] ?? null
  );
}

export async function getListingBySlug(slug: string) {
  const db = await getDb();
  const listing = await findListingBySlug(slug);
  if (!listing) return null;

  const isPublic =
    listing.status === "published" || listing.status === "reserved";
  if (isPublic) {
    await db
      .update(marketplaceListings)
      .set({ viewCount: sql`${marketplaceListings.viewCount} + 1` })
      .where(eq(marketplaceListings.id, listing.id));
  }

  const [photos, score, profile, vehicle] = await Promise.all([
    db
      .select()
      .from(listingPhotos)
      .where(eq(listingPhotos.listingId, listing.id))
      .orderBy(asc(listingPhotos.sortOrder)),
    db
      .select()
      .from(vehicleScores)
      .where(eq(vehicleScores.vehicleId, listing.vehicleId))
      .limit(1),
    db
      .select()
      .from(vehicleProfiles)
      .where(eq(vehicleProfiles.vehicleId, listing.vehicleId))
      .limit(1),
    db
      .select()
      .from(vehicles)
      .where(eq(vehicles.id, listing.vehicleId))
      .limit(1),
  ]);

  return {
    listing: {
      ...listing,
      viewCount: isPublic ? listing.viewCount + 1 : listing.viewCount,
    },
    photos,
    score: score[0] ?? null,
    profile: profile[0] ?? null,
    vehicle: vehicle[0] ?? null,
  };
}

export async function toggleFavorite(userId: string, listingId: string) {
  const db = await getDb();
  const existing = await db
    .select()
    .from(listingFavorites)
    .where(
      and(
        eq(listingFavorites.userId, userId),
        eq(listingFavorites.listingId, listingId),
      ),
    )
    .limit(1);
  if (existing[0]) {
    await db
      .delete(listingFavorites)
      .where(eq(listingFavorites.id, existing[0].id));
    await db
      .update(marketplaceListings)
      .set({
        favoriteCount: sql`greatest(${marketplaceListings.favoriteCount} - 1, 0)`,
      })
      .where(eq(marketplaceListings.id, listingId));
    return { favorited: false };
  }
  await db.insert(listingFavorites).values({ userId, listingId });
  await db
    .update(marketplaceListings)
    .set({ favoriteCount: sql`${marketplaceListings.favoriteCount} + 1` })
    .where(eq(marketplaceListings.id, listingId));
  return { favorited: true };
}

export async function listSellerListings(userId: string) {
  const db = await getDb();
  return db
    .select()
    .from(marketplaceListings)
    .where(eq(marketplaceListings.sellerUserId, userId))
    .orderBy(desc(marketplaceListings.updatedAt));
}
