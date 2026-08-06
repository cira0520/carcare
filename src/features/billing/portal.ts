import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { lemonFetch } from "./lemon";

type SubscriptionResponse = {
  data?: {
    attributes?: {
      urls?: {
        customer_portal?: string;
      };
    };
  };
};

/**
 * Open Lemon Squeezy customer portal for an existing subscription.
 * Customer/subscription IDs are stored in users.stripe_* columns
 * (legacy column names; values are Lemon IDs).
 */
export async function createBillingPortalSession(input: {
  userId: string;
  email: string;
  name?: string | null;
  locale: string;
}): Promise<string> {
  const db = await getDb();
  const rows = await db
    .select({
      stripeSubscriptionId: users.stripeSubscriptionId,
      stripeCustomerId: users.stripeCustomerId,
    })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  const subId = rows[0]?.stripeSubscriptionId;
  if (!subId) {
    throw new Error("LEMON_SUBSCRIPTION_MISSING");
  }

  const res = await lemonFetch<SubscriptionResponse>(
    `/subscriptions/${subId}`,
  );
  const url = res.data?.attributes?.urls?.customer_portal;
  if (!url) throw new Error("PORTAL_URL_MISSING");
  return url;
}
