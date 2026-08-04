import { and, asc, desc, eq, or, sql } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  marketplaceListings,
  marketplaceMessages,
} from "@/lib/db/schema";

type MarketplaceMessage = typeof marketplaceMessages.$inferSelect;

export async function sendListingMessage(input: {
  listingId: string;
  fromUserId: string;
  toUserId: string;
  body: string;
}) {
  const body = input.body.trim();
  if (body.length < 1 || body.length > 2000) {
    throw new Error("MESSAGE_INVALID");
  }
  if (input.fromUserId === input.toUserId) {
    throw new Error("MESSAGE_SELF");
  }

  const db = await getDb();
  const listing = (
    await db
      .select({
        id: marketplaceListings.id,
        sellerUserId: marketplaceListings.sellerUserId,
        status: marketplaceListings.status,
      })
      .from(marketplaceListings)
      .where(eq(marketplaceListings.id, input.listingId))
      .limit(1)
  )[0];
  if (!listing) throw new Error("LISTING_NOT_FOUND");
  if (!["published", "reserved"].includes(listing.status)) {
    throw new Error("LISTING_NOT_OPEN");
  }

  const participant =
    input.fromUserId === listing.sellerUserId ||
    input.toUserId === listing.sellerUserId;
  if (!participant) throw new Error("MESSAGE_FORBIDDEN");

  // Buyer must message the seller; seller replies to that buyer.
  const allowedPair =
    (input.fromUserId !== listing.sellerUserId &&
      input.toUserId === listing.sellerUserId) ||
    (input.fromUserId === listing.sellerUserId &&
      input.toUserId !== listing.sellerUserId);
  if (!allowedPair) throw new Error("MESSAGE_FORBIDDEN");

  const rows = await db
    .insert(marketplaceMessages)
    .values({
      listingId: input.listingId,
      fromUserId: input.fromUserId,
      toUserId: input.toUserId,
      body,
    })
    .returning();
  return rows[0]!;
}

export async function listListingMessages(
  listingId: string,
  userId: string,
) {
  const db = await getDb();
  const listing = (
    await db
      .select({
        id: marketplaceListings.id,
        sellerUserId: marketplaceListings.sellerUserId,
      })
      .from(marketplaceListings)
      .where(eq(marketplaceListings.id, listingId))
      .limit(1)
  )[0];
  if (!listing) throw new Error("LISTING_NOT_FOUND");

  const rows = await db
    .select()
    .from(marketplaceMessages)
    .where(eq(marketplaceMessages.listingId, listingId))
    .orderBy(asc(marketplaceMessages.createdAt));

  // Only seller or a participant in the thread may read.
  const isSeller = userId === listing.sellerUserId;
  const mine = rows.filter(
    (m: MarketplaceMessage) =>
      m.fromUserId === userId || m.toUserId === userId,
  );
  if (!isSeller && mine.length === 0 && rows.length > 0) {
    throw new Error("MESSAGE_FORBIDDEN");
  }
  const visible = isSeller ? rows : mine;

  // Mark inbound as read
  await db
    .update(marketplaceMessages)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(marketplaceMessages.listingId, listingId),
        eq(marketplaceMessages.toUserId, userId),
        sql`${marketplaceMessages.readAt} IS NULL`,
      ),
    );

  return { listing, messages: visible };
}

export async function listInboxForUser(userId: string) {
  const db = await getDb();
  const rows = await db
    .select({
      id: marketplaceMessages.id,
      body: marketplaceMessages.body,
      createdAt: marketplaceMessages.createdAt,
      readAt: marketplaceMessages.readAt,
      fromUserId: marketplaceMessages.fromUserId,
      toUserId: marketplaceMessages.toUserId,
      listingId: marketplaceMessages.listingId,
      listingTitle: marketplaceListings.title,
      listingSlug: marketplaceListings.slug,
      listingStatus: marketplaceListings.status,
    })
    .from(marketplaceMessages)
    .innerJoin(
      marketplaceListings,
      eq(marketplaceMessages.listingId, marketplaceListings.id),
    )
    .where(
      or(
        eq(marketplaceMessages.toUserId, userId),
        eq(marketplaceMessages.fromUserId, userId),
      ),
    )
    .orderBy(desc(marketplaceMessages.createdAt))
    .limit(100);

  return rows;
}

export async function countUnreadMessages(userId: string) {
  const db = await getDb();
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(marketplaceMessages)
    .where(
      and(
        eq(marketplaceMessages.toUserId, userId),
        sql`${marketplaceMessages.readAt} IS NULL`,
      ),
    );
  return Number(rows[0]?.count ?? 0);
}
