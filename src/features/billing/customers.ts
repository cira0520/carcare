import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { getStripe } from "./stripe";

export async function getOrCreateStripeCustomer(input: {
  userId: string;
  email: string;
  name?: string | null;
}): Promise<string> {
  const db = await getDb();
  const rows = await db
    .select({
      id: users.id,
      stripeCustomerId: users.stripeCustomerId,
      email: users.email,
      name: users.name,
    })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  const user = rows[0];
  if (!user) throw new Error("USER_NOT_FOUND");

  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const stripe = await getStripe();
  const customer = await stripe.customers.create({
    email: input.email || user.email,
    name: input.name ?? user.name ?? undefined,
    metadata: { userId: input.userId },
  });

  await db
    .update(users)
    .set({
      stripeCustomerId: customer.id,
      updatedAt: new Date(),
    })
    .where(eq(users.id, input.userId));

  return customer.id;
}
