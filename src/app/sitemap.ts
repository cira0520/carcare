import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";

const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const PATHS = [
  "",
  "/about",
  "/contact",
  "/marketplace",
  "/privacy",
  "/terms",
  "/refund",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    for (const path of PATHS) {
      entries.push({
        url: `${baseUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.6,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((code) => [
              code,
              `${baseUrl}/${code}${path}`,
            ]),
          ),
        },
      });
    }
  }

  return entries;
}
