import { cache } from "react";
import { getSiteAnalyticsSnapshot } from "./service";

/** Deduplicate Umami API fetches across layout + page in one request. */
export const getCachedSiteAnalytics = cache(getSiteAnalyticsSnapshot);
