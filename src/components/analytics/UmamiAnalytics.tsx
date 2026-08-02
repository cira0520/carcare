"use client";

import Script from "next/script";

/**
 * Loads Umami only when public env is configured (no-op otherwise).
 */
export function UmamiAnalytics() {
  const srcBase = process.env.NEXT_PUBLIC_UMAMI_URL?.replace(/\/$/, "");
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;

  if (!srcBase || !websiteId) return null;

  return (
    <Script
      async
      defer
      src={`${srcBase}/script.js`}
      data-website-id={websiteId}
      strategy="afterInteractive"
    />
  );
}
