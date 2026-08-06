import type { BillingProvider } from "@/lib/db/schema/subscriptions";
import { BILLING_PROVIDERS } from "@/lib/db/schema/subscriptions";

export type PaymentMode = "test" | "production";

export function getPaymentProvider(): BillingProvider {
  const raw = (process.env.PAYMENT_PROVIDER || "lemonsqueezy")
    .trim()
    .toLowerCase();
  if ((BILLING_PROVIDERS as readonly string[]).includes(raw)) {
    return raw as BillingProvider;
  }
  return "lemonsqueezy";
}

export function getPaymentMode(): PaymentMode {
  const raw = (process.env.PAYMENT_MODE || "test").trim().toLowerCase();
  return raw === "production" || raw === "live" ? "production" : "test";
}

/**
 * Fail clearly when production mode is missing required secrets for the
 * active provider. Called from webhook/checkout paths (not on every request).
 */
export function assertProductionBillingConfig(): void {
  if (getPaymentMode() !== "production") return;
  const provider = getPaymentProvider();
  const missing: string[] = [];

  if (provider === "lemonsqueezy") {
    if (!process.env.LEMON_SQUEEZY_API_KEY?.trim() && !process.env.LEMONSQUEEZY_API_KEY?.trim()) {
      // DB admin config may still supply the key — only warn on empty env when
      // LEMON_SQUEEZY_REQUIRE_ENV=true
      if (process.env.LEMON_SQUEEZY_REQUIRE_ENV === "true") {
        missing.push("LEMON_SQUEEZY_API_KEY");
      }
    }
  }

  if (provider === "fastspring") {
    if (!process.env.FASTSPRING_USERNAME?.trim() && !process.env.FASTSPRING_API_USERNAME?.trim()) {
      missing.push("FASTSPRING_USERNAME");
    }
    if (!process.env.FASTSPRING_PASSWORD?.trim() && !process.env.FASTSPRING_API_PASSWORD?.trim()) {
      missing.push("FASTSPRING_PASSWORD");
    }
    if (!process.env.FASTSPRING_WEBHOOK_SECRET?.trim()) {
      missing.push("FASTSPRING_WEBHOOK_SECRET");
    }
  }

  if (missing.length) {
    throw new Error(
      `Production billing misconfigured for ${provider}: missing ${missing.join(", ")}`,
    );
  }
}

export function getAppBaseUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
