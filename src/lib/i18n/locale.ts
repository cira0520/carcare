import { routing, type AppLocale } from "@/i18n/routing";

/** BCP 47 tags for Intl date/number formatting. */
export const LOCALE_BCP47: Record<AppLocale, string> = {
  en: "en-GB",
  sr: "sr-RS",
  de: "de-DE",
};

/** Open Graph locale codes. */
export const LOCALE_OG: Record<AppLocale, string> = {
  en: "en_US",
  sr: "sr_RS",
  de: "de_DE",
};

export const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "EN",
  sr: "SR",
  de: "DE",
};

export function isAppLocale(value: string): value is AppLocale {
  return (routing.locales as readonly string[]).includes(value);
}

export function toBcp47(locale: string): string {
  if (isAppLocale(locale)) return LOCALE_BCP47[locale];
  return LOCALE_BCP47.en;
}

export function toOgLocale(locale: string): string {
  if (isAppLocale(locale)) return LOCALE_OG[locale];
  return LOCALE_OG.en;
}

export function alternateOgLocales(locale: string): string[] {
  return routing.locales
    .filter((code) => code !== locale)
    .map((code) => LOCALE_OG[code]);
}
