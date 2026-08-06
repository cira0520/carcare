import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";

export const PARTNERS_SETTINGS_KEY = "landing.partners";

export type PartnerItem = {
  id: string;
  name: string;
  logoUrl: string;
  href: string | null;
  sortOrder: number;
  enabled: boolean;
};

export type PartnersConfig = {
  items: PartnerItem[];
};

const EMPTY: PartnersConfig = { items: [] };

function normalizeHref(raw: string | null | undefined): string | null {
  const value = String(raw || "").trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function normalizeItem(raw: unknown, index: number): PartnerItem | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  const name = String(row.name || "").trim();
  const logoUrl = String(row.logoUrl || "").trim();
  if (!name || !logoUrl) return null;
  const sortOrder =
    typeof row.sortOrder === "number" && Number.isFinite(row.sortOrder)
      ? Math.round(row.sortOrder)
      : index;
  return {
    id: String(row.id || randomUUID()),
    name: name.slice(0, 120),
    logoUrl,
    href: normalizeHref(
      typeof row.href === "string" ? row.href : null,
    ),
    sortOrder,
    enabled: row.enabled !== false,
  };
}

function parseConfig(raw: string | null | undefined): PartnersConfig {
  if (!raw) return { ...EMPTY, items: [] };
  try {
    const parsed = JSON.parse(raw) as { items?: unknown };
    const items = Array.isArray(parsed?.items)
      ? parsed.items
          .map((item, i) => normalizeItem(item, i))
          .filter((item): item is PartnerItem => Boolean(item))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      : [];
    return { items };
  } catch {
    return { ...EMPTY, items: [] };
  }
}

export async function getPartnersConfig(): Promise<PartnersConfig> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, PARTNERS_SETTINGS_KEY))
      .limit(1);
    return parseConfig(rows[0]?.valueJson);
  } catch {
    return { ...EMPTY, items: [] };
  }
}

/** Enabled partners for the public landing marquee. */
export async function getEnabledPartners(): Promise<PartnerItem[]> {
  const config = await getPartnersConfig();
  return config.items.filter((item) => item.enabled && item.logoUrl);
}

export async function savePartnersConfig(input: {
  items: PartnerItem[];
  adminId: string;
}): Promise<PartnersConfig> {
  const items = input.items
    .map((item, i) =>
      normalizeItem(
        {
          ...item,
          sortOrder:
            typeof item.sortOrder === "number" ? item.sortOrder : i,
        },
        i,
      ),
    )
    .filter((item): item is PartnerItem => Boolean(item))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));

  const valueJson = JSON.stringify({ items } satisfies PartnersConfig);
  const db = await getDb();
  const existing = await db
    .select({ key: platformSettings.key })
    .from(platformSettings)
    .where(eq(platformSettings.key, PARTNERS_SETTINGS_KEY))
    .limit(1);

  if (existing[0]) {
    await db
      .update(platformSettings)
      .set({
        valueJson,
        updatedAt: new Date(),
        updatedByAdminId: input.adminId,
      })
      .where(eq(platformSettings.key, PARTNERS_SETTINGS_KEY));
  } else {
    await db.insert(platformSettings).values({
      key: PARTNERS_SETTINGS_KEY,
      valueJson,
      updatedByAdminId: input.adminId,
    });
  }

  return { items };
}

export function newPartnerId(): string {
  return randomUUID();
}
