/**
 * NOWPayments crypto checkout (invoice + IPN).
 * Docs: https://documenter.getpostman.com/view/7907941/2s93JusNJt
 */

export type NowPaymentsConfig = {
  apiKey: string;
  ipnSecret: string;
  /** Optional preferred pay currency (e.g. usdttrc20). Empty = user picks on invoice. */
  preferredPayCurrency: string | null;
  enabled: boolean;
  configured: boolean;
};

export function resolveNowPaymentsConfig(): NowPaymentsConfig {
  const apiKey = process.env.NOWPAYMENTS_API_KEY?.trim() || "";
  const ipnSecret = process.env.NOWPAYMENTS_IPN_SECRET?.trim() || "";
  const preferredPayCurrency =
    process.env.NOWPAYMENTS_PAY_CURRENCY?.trim().toLowerCase() || null;
  const enabledFlag =
    (process.env.NOWPAYMENTS_ENABLED ?? "true").trim().toLowerCase() !==
    "false";

  return {
    apiKey,
    ipnSecret,
    preferredPayCurrency,
    enabled: enabledFlag && Boolean(apiKey),
    configured: Boolean(apiKey && ipnSecret),
  };
}

export function isNowPaymentsEnabled(): boolean {
  return resolveNowPaymentsConfig().enabled;
}

export function getNowPaymentsApiBase(): string {
  const sandbox =
    (process.env.NOWPAYMENTS_SANDBOX ?? "").trim().toLowerCase() === "true";
  return sandbox
    ? "https://api-sandbox.nowpayments.io/v1"
    : "https://api.nowpayments.io/v1";
}
