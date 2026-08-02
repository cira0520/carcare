import Stripe from "stripe";
import { resolveStripeConfig } from "./stripe-config";

let stripeClient: Stripe | null = null;
let stripeKeyUsed: string | null = null;

export async function getStripe(): Promise<Stripe> {
  const { secretKey } = await resolveStripeConfig();
  if (!secretKey) {
    throw new Error("STRIPE_NOT_CONFIGURED");
  }
  if (!stripeClient || stripeKeyUsed !== secretKey) {
    stripeClient = new Stripe(secretKey, {
      typescript: true,
    });
    stripeKeyUsed = secretKey;
  }
  return stripeClient;
}

export function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
