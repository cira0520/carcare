/**
 * Minimal Umami Stats API client (server-side).
 * Works with self-hosted Umami behind BASE_PATH=/umami.
 */

export type UmamiPeriodStats = {
  pageviews: number;
  visitors: number;
  visits: number;
  bounces: number;
  totaltime: number;
};

export type UmamiMetricRow = {
  x: string;
  y: number;
};

function apiBase(): string | null {
  const raw =
    process.env.UMAMI_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_UMAMI_URL?.trim() ||
    "";
  if (!raw) return null;
  return raw.replace(/\/$/, "");
}

function websiteId(): string | null {
  const id = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim();
  return id || null;
}

export function isUmamiConfigured(): boolean {
  return Boolean(apiBase() && websiteId());
}

export function isUmamiApiAuthConfigured(): boolean {
  return Boolean(
    process.env.UMAMI_API_TOKEN?.trim() ||
      (process.env.UMAMI_USERNAME?.trim() &&
        process.env.UMAMI_PASSWORD?.trim()),
  );
}

async function loginToken(base: string): Promise<string | null> {
  const token = process.env.UMAMI_API_TOKEN?.trim();
  if (token) return token;

  const username = process.env.UMAMI_USERNAME?.trim();
  const password = process.env.UMAMI_PASSWORD?.trim();
  if (!username || !password) return null;

  const res = await fetch(`${base}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { token?: string };
  return data.token || null;
}

async function umamiGet<T>(
  path: string,
  query: Record<string, string | number>,
): Promise<T | null> {
  const base = apiBase();
  const id = websiteId();
  if (!base || !id) return null;

  const token = await loginToken(base);
  if (!token) return null;

  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    qs.set(k, String(v));
  }

  const url = `${base}/api/websites/${id}${path}?${qs.toString()}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

function readStatValue(
  raw: unknown,
): number {
  if (typeof raw === "number") return raw;
  if (raw && typeof raw === "object" && "value" in raw) {
    const v = (raw as { value: unknown }).value;
    return typeof v === "number" ? v : Number(v) || 0;
  }
  return Number(raw) || 0;
}

export async function fetchUmamiStats(
  startAt: number,
  endAt: number,
): Promise<UmamiPeriodStats | null> {
  const data = await umamiGet<Record<string, unknown>>("/stats", {
    startAt,
    endAt,
  });
  if (!data) return null;
  return {
    pageviews: readStatValue(data.pageviews),
    visitors: readStatValue(data.visitors),
    visits: readStatValue(data.visits),
    bounces: readStatValue(data.bounces),
    totaltime: readStatValue(data.totaltime),
  };
}

export async function fetchUmamiMetrics(
  startAt: number,
  endAt: number,
  type: "country" | "region" | "city" | "url" | "referrer" | "device" | "browser",
  limit = 20,
): Promise<UmamiMetricRow[]> {
  const data = await umamiGet<UmamiMetricRow[]>("/metrics", {
    startAt,
    endAt,
    type,
    limit,
  });
  if (!Array.isArray(data)) return [];
  return data
    .filter((r) => r && typeof r.x === "string")
    .map((r) => ({ x: r.x || "Unknown", y: Number(r.y) || 0 }));
}

export function publicUmamiDashboardUrl(): string | null {
  const explicit = process.env.UMAMI_DASHBOARD_URL?.trim()?.replace(/\/$/, "");
  if (explicit) return explicit;

  const domain = process.env.DOMAIN?.trim() || process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (domain) {
    try {
      if (domain.startsWith("http")) {
        const host = new URL(domain).hostname;
        return `https://umami.${host}`;
      }
      return `https://umami.${domain.replace(/^umami\./, "")}`;
    } catch {
      /* fall through */
    }
  }

  const base =
    process.env.NEXT_PUBLIC_UMAMI_URL?.trim()?.replace(/\/$/, "") || null;
  // Path-based /umami redirects to subdomain; prefer subdomain when possible.
  if (base?.endsWith("/umami")) {
    try {
      const u = new URL(base);
      return `${u.protocol}//umami.${u.hostname}`;
    } catch {
      return base;
    }
  }
  return base;
}
