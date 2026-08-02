import { getOrCreateStripeCustomer } from "./customers";
import { getAppBaseUrl, getStripe } from "./stripe";

export async function createBillingPortalSession(input: {
  userId: string;
  email: string;
  name?: string | null;
  locale: string;
}): Promise<string> {
  const customerId = await getOrCreateStripeCustomer({
    userId: input.userId,
    email: input.email,
    name: input.name,
  });

  const stripe = await getStripe();
  const base = getAppBaseUrl();
  const locale = input.locale || "en";

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${base}/${locale}/app/billing`,
  });

  return session.url;
}
