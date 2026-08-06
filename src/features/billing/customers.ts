/**
 * Lemon Squeezy creates customers at checkout; we persist customer/subscription
 * IDs from webhooks into users.stripe_* columns (legacy names).
 */
export async function getOrCreateStripeCustomer(_input: {
  userId: string;
  email: string;
  name?: string | null;
}): Promise<string | null> {
  return null;
}
