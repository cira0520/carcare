import {
  CURRENCIES,
  type CurrencyCode,
} from "@/lib/db/schema/expenses";
import { toBcp47 } from "@/lib/i18n/locale";

/** Units of each currency per 1 EUR (approx. display rates). */
export const EUR_TO: Record<CurrencyCode, number> = {
  EUR: 1,
  USD: 1.08,
  RSD: 117,
};

export function isCurrency(value: unknown): value is CurrencyCode {
  return (
    typeof value === "string" &&
    (CURRENCIES as readonly string[]).includes(value)
  );
}

export function convertAmount(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
): number {
  if (from === to) return amount;
  const inEur = amount / EUR_TO[from];
  return inEur * EUR_TO[to];
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  locale: string,
): string {
  try {
    return new Intl.NumberFormat(toBcp47(locale), {
      style: "currency",
      currency,
      maximumFractionDigits: currency === "RSD" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export const DISPLAY_CURRENCY_COOKIE = "cc_currency";

export function displayCurrencyCookieOptions(
  maxAgeSeconds = 60 * 60 * 24 * 365,
) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: false,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
