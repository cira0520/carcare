import { and, eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { dealerAccounts, dealerMembers } from "@/lib/db/schema";

export async function createDealerAccount(
  ownerUserId: string,
  input: {
    companyName: string;
    city?: string;
    country?: string;
    phone?: string;
    taxId?: string;
  },
) {
  const db = await getDb();
  const existing = await db
    .select()
    .from(dealerAccounts)
    .where(eq(dealerAccounts.ownerUserId, ownerUserId))
    .limit(1);
  if (existing[0]) return existing[0];

  const rows = await db
    .insert(dealerAccounts)
    .values({
      ownerUserId,
      companyName: input.companyName,
      city: input.city,
      country: input.country,
      phone: input.phone,
      taxId: input.taxId,
      verifiedBadge: false,
      plan: "dealer",
      status: "active",
    })
    .returning();
  const dealer = rows[0]!;
  await db.insert(dealerMembers).values({
    dealerId: dealer.id,
    userId: ownerUserId,
    role: "owner",
  });
  return dealer;
}

export async function getDealerForUser(userId: string) {
  const db = await getDb();
  const owned = await db
    .select()
    .from(dealerAccounts)
    .where(eq(dealerAccounts.ownerUserId, userId))
    .limit(1);
  if (owned[0]) return owned[0];

  const membership = await db
    .select({ dealer: dealerAccounts })
    .from(dealerMembers)
    .innerJoin(dealerAccounts, eq(dealerMembers.dealerId, dealerAccounts.id))
    .where(eq(dealerMembers.userId, userId))
    .limit(1);
  return membership[0]?.dealer ?? null;
}

export async function assertDealerAccess(userId: string, dealerId: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(dealerMembers)
    .where(
      and(eq(dealerMembers.dealerId, dealerId), eq(dealerMembers.userId, userId)),
    )
    .limit(1);
  if (!rows[0]) throw new Error("DEALER_FORBIDDEN");
  return rows[0];
}
