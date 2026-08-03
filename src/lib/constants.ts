/**
 * Shared application constants (scaffold).
 */
export const APP_NAME = "CarCare Digital";
export const SUPPORTED_LOCALES = ["en", "sr", "de"] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];
