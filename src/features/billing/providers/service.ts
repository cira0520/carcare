import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema/users";
import { getBillingAdapter } from "./registry";
import { getActiveSubscriptionForUser } from "./store";
import type { CheckoutInput, PortalInput } from "./types";
import type { BillingProvider } from "@/lib/db/schema/subscriptions";

/**
 * Provider-agnostic billing façade used by app/workshop actions.
 * Entitlements continue to flow through users.plan after webhook sync.
 */
export async function createProviderCheckout(input: CheckoutInput) {
  const adapter = getBillingAdapter();
  if (!(await adapter.isCheckoutLive())) {
    throw new Error(
      (await adapter.isConfigured())
        ? "CHECKOUT_COMING_SOON"
        : "PROVIDER_NOT_CONFIGURED",
    );
  }
  return adapter.createCheckout(input);
}

export async function createProviderPortal(input: PortalInput) {
  const adapter = getBillingAdapter();
  if (!(await adapter.isConfigured())) {
    throw new Error("PROVIDER_NOT_CONFIGURED");
  }

  let providerSubscriptionId = input.providerSubscriptionId;
  if (!providerSubscriptionId) {
    const sub = await getActiveSubscriptionForUser(input.userId);
    providerSubscriptionId = sub?.providerSubscriptionId ?? null;
    if (!providerSubscriptionId) {
      const db = await getDb();
      const rows = await db
        .select({ stripeSubscriptionId: users.stripeSubscriptionId })
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);
      providerSubscriptionId = rows[0]?.stripeSubscriptionId ?? null;
    }
  }

  return adapter.getCustomerPortalUrl({
    ...input,
    providerSubscriptionId,
  });
}

export function activeProviderId(): BillingProvider {
  return getBillingAdapter().id;
}
