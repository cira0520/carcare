import {
  fetchUmamiMetrics,
  fetchUmamiStats,
  isUmamiApiAuthConfigured,
  isUmamiConfigured,
  publicUmamiDashboardUrl,
  publicUmamiVisitorsUrl,
  type UmamiMetricRow,
  type UmamiPeriodStats,
} from "./umami-client";

export type MonthWindow = {
  key: string;
  label: string;
  startAt: number;
  endAt: number;
  stats: UmamiPeriodStats | null;
};

export type SiteAnalyticsSnapshot = {
  configured: boolean;
  authConfigured: boolean;
  websiteId: string | null;
  dashboardUrl: string | null;
  visitorsUrl: string | null;
  error: string | null;
  thisMonth: MonthWindow;
  lastMonth: MonthWindow;
  last30Days: {
    startAt: number;
    endAt: number;
    stats: UmamiPeriodStats | null;
  };
  /** Overview + Visitors shared */
  countries: UmamiMetricRow[];
  regions: UmamiMetricRow[];
  topPages: UmamiMetricRow[];
  referrers: UmamiMetricRow[];
  /** Visitors tab (Umami-style breakdowns) */
  cities: UmamiMetricRow[];
  browsers: UmamiMetricRow[];
  operatingSystems: UmamiMetricRow[];
  devices: UmamiMetricRow[];
  languages: UmamiMetricRow[];
  screens: UmamiMetricRow[];
};

function monthBounds(d: Date): { start: Date; end: Date; key: string; label: string } {
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1, 0, 0, 0, 0));
  const end = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0, 0, 0),
  );
  const key = `${start.getUTCFullYear()}-${String(start.getUTCMonth() + 1).padStart(2, "0")}`;
  const label = start.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return { start, end, key, label };
}

const emptyMetrics = {
  countries: [] as UmamiMetricRow[],
  regions: [] as UmamiMetricRow[],
  topPages: [] as UmamiMetricRow[],
  referrers: [] as UmamiMetricRow[],
  cities: [] as UmamiMetricRow[],
  browsers: [] as UmamiMetricRow[],
  operatingSystems: [] as UmamiMetricRow[],
  devices: [] as UmamiMetricRow[],
  languages: [] as UmamiMetricRow[],
  screens: [] as UmamiMetricRow[],
};

export async function getSiteAnalyticsSnapshot(): Promise<SiteAnalyticsSnapshot> {
  const configured = isUmamiConfigured();
  const authConfigured = isUmamiApiAuthConfigured();
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() || null;
  const dashboardUrl = publicUmamiDashboardUrl();
  const visitorsUrl = publicUmamiVisitorsUrl();

  const now = new Date();
  const thisM = monthBounds(now);
  const lastM = monthBounds(
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 15)),
  );
  const endAt = now.getTime();
  const start30 = endAt - 30 * 24 * 60 * 60 * 1000;

  const emptyStats = null;
  const base: SiteAnalyticsSnapshot = {
    configured,
    authConfigured,
    websiteId,
    dashboardUrl,
    visitorsUrl,
    error: null,
    thisMonth: {
      key: thisM.key,
      label: thisM.label,
      startAt: thisM.start.getTime(),
      endAt: Math.min(thisM.end.getTime(), endAt),
      stats: emptyStats,
    },
    lastMonth: {
      key: lastM.key,
      label: lastM.label,
      startAt: lastM.start.getTime(),
      endAt: lastM.end.getTime(),
      stats: emptyStats,
    },
    last30Days: { startAt: start30, endAt, stats: emptyStats },
    ...emptyMetrics,
  };

  if (!configured) {
    return { ...base, error: "not_configured" };
  }
  if (!authConfigured) {
    return { ...base, error: "auth_missing" };
  }

  try {
    const thisEnd = Math.min(thisM.end.getTime(), endAt);
    const rangeStart = thisM.start.getTime();

    const [
      thisStats,
      lastStats,
      days30,
      countries,
      regions,
      topPages,
      referrers,
      cities,
      browsers,
      operatingSystems,
      devices,
      languages,
      screens,
    ] = await Promise.all([
      fetchUmamiStats(rangeStart, thisEnd),
      fetchUmamiStats(lastM.start.getTime(), lastM.end.getTime()),
      fetchUmamiStats(start30, endAt),
      fetchUmamiMetrics(rangeStart, thisEnd, "country", 25),
      fetchUmamiMetrics(rangeStart, thisEnd, "region", 25),
      fetchUmamiMetrics(rangeStart, thisEnd, "url", 20),
      fetchUmamiMetrics(rangeStart, thisEnd, "referrer", 20),
      fetchUmamiMetrics(rangeStart, thisEnd, "city", 25),
      fetchUmamiMetrics(rangeStart, thisEnd, "browser", 15),
      fetchUmamiMetrics(rangeStart, thisEnd, "os", 15),
      fetchUmamiMetrics(rangeStart, thisEnd, "device", 10),
      fetchUmamiMetrics(rangeStart, thisEnd, "language", 15),
      fetchUmamiMetrics(rangeStart, thisEnd, "screen", 10),
    ]);

    if (!thisStats && !lastStats && !days30) {
      return { ...base, error: "api_failed" };
    }

    return {
      ...base,
      error: null,
      thisMonth: { ...base.thisMonth, endAt: thisEnd, stats: thisStats },
      lastMonth: { ...base.lastMonth, stats: lastStats },
      last30Days: { startAt: start30, endAt, stats: days30 },
      countries,
      regions,
      topPages,
      referrers,
      cities,
      browsers,
      operatingSystems,
      devices,
      languages,
      screens,
    };
  } catch {
    return { ...base, error: "api_failed" };
  }
}
