/** Client-safe expense enums (no Node `crypto` / drizzle table defs). */

export const EXPENSE_CATEGORIES = [
  "fuel",
  "service",
  "parts",
  "registration",
  "insurance",
  "tires",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export const CURRENCIES = ["EUR", "USD", "RSD"] as const;
export type CurrencyCode = (typeof CURRENCIES)[number];
