import { getPaymentProvider } from "./config";
import { fastspringAdapter } from "./fastspring-adapter";
import { lemonAdapter } from "./lemon-adapter";
import type { PaymentProviderAdapter } from "./types";
import type { BillingProvider } from "@/lib/db/schema/subscriptions";

const adapters: Record<BillingProvider, PaymentProviderAdapter> = {
  lemonsqueezy: lemonAdapter,
  fastspring: fastspringAdapter,
};

export function getBillingAdapter(
  provider?: BillingProvider,
): PaymentProviderAdapter {
  const id = provider || getPaymentProvider();
  return adapters[id];
}

export function listBillingAdapters(): PaymentProviderAdapter[] {
  return Object.values(adapters);
}

export async function isActiveProviderCheckoutLive(): Promise<boolean> {
  return getBillingAdapter().isCheckoutLive();
}

export async function isActiveProviderConfigured(): Promise<boolean> {
  return getBillingAdapter().isConfigured();
}
