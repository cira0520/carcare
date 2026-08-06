import type { BillingInterval, PaidPlan } from "@/features/billing/plans";
import type {
  BillingProvider,
  SubscriptionStatus,
} from "@/lib/db/schema/subscriptions";

export type CheckoutInput = {
  userId: string;
  email: string;
  name?: string | null;
  plan: PaidPlan;
  interval: BillingInterval;
  locale: string;
  /** B2B only */
  workshopId?: string | null;
  tenant?: "b2c" | "b2b";
};

export type CheckoutResult = {
  url: string;
  provider: BillingProvider;
};

export type PortalInput = {
  userId: string;
  email: string;
  name?: string | null;
  locale: string;
  providerSubscriptionId?: string | null;
};

export type PortalResult = {
  url: string;
  provider: BillingProvider;
};

export type NormalizedSubscriptionUpdate = {
  userId: string | null;
  workshopId?: string | null;
  tenant?: "b2c" | "b2b";
  provider: BillingProvider;
  providerCustomerId: string | null;
  providerSubscriptionId: string | null;
  providerOrderId?: string | null;
  providerProductId?: string | null;
  providerVariantId?: string | null;
  planId: PaidPlan | string;
  status: SubscriptionStatus;
  currentPeriodStart?: Date | null;
  currentPeriodEnd?: Date | null;
  cancelAtPeriodEnd?: boolean;
  canceledAt?: Date | null;
  trialStart?: Date | null;
  trialEnd?: Date | null;
  lastPaymentAt?: Date | null;
  nextPaymentAt?: Date | null;
};

export type WebhookHandleResult = {
  ok: boolean;
  ignored?: boolean;
  duplicate?: boolean;
  error?: string;
};

export type PaymentProviderAdapter = {
  id: BillingProvider;
  createCheckout(input: CheckoutInput): Promise<CheckoutResult>;
  getCustomerPortalUrl(input: PortalInput): Promise<PortalResult>;
  verifyWebhook(rawBody: string, signatureHeader: string | null): Promise<boolean>;
  handleWebhook(rawBody: string): Promise<WebhookHandleResult>;
  isConfigured(): Promise<boolean>;
  isCheckoutLive(): Promise<boolean>;
};
