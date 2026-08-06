import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";

export const PARTNERS_SETTINGS_KEY = "landing.partners";

export const PARTNER_PLACEMENTS = ["strip", "vin", "footer"] as const;
export type PartnerPlacement = (typeof PARTNER_PLACEMENTS)[number];

export type PartnerPlacements = Record<PartnerPlacement, boolean>;

export type PartnerItem = {
  id: string;
  name: string;
  logoUrl: string;
  href: string | null;
  /** Short line for the VIN contextual slot (optional). */
  blurb: string | null;
  sortOrder: number;
  enabled: boolean;
  placements: PartnerPlacements;
};

export type PartnersConfig = {
  items: PartnerItem[];
};

const EMPTY: PartnersConfig = { items: [] };

const DEFAULT_PLACEMENTS: PartnerPlacements = {
  strip: true,
  vin: true,
  footer: true,
};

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

function normalizePlacements(raw: unknown): PartnerPlacements {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_PLACEMENTS };
  }
  const row = raw as Record<string, unknown>;
  // Legacy items without placements → show everywhere (matches mockup intent).
  const hasAnyKey = PARTNER_PLACEMENTS.some((key) => key in row);
  if (!hasAnyKey) return { ...DEFAULT_PLACEMENTS };
  return {
    strip: row.strip !== false,
    vin: row.vin === true || row.vin === "1" || row.vin === "on",
    footer: row.footer !== false,
  };
}

/** Read placement checkboxes from a multipart admin form. */
export function placementsFromFormData(formData: FormData): PartnerPlacements {
  const checked = (name: string) =>
    formData.get(name) === "1" || formData.get(name) === "on";
  return {
    strip: checked("placement_strip"),
    vin: checked("placement_vin"),
    footer: checked("placement_footer"),
  };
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
  const blurbRaw = String(row.blurb || "").trim();
  return {
    id: String(row.id || randomUUID()),
    name: name.slice(0, 120),
    logoUrl,
    href: normalizeHref(
      typeof row.href === "string" ? row.href : null,
    ),
    blurb: blurbRaw ? blurbRaw.slice(0, 160) : null,
    sortOrder,
    enabled: row.enabled !== false,
    placements: normalizePlacements(row.placements),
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

/** Enabled partners for a specific public placement. */
export async function getPartnersForPlacement(
  placement: PartnerPlacement,
): Promise<PartnerItem[]> {
  const config = await getPartnersConfig();
  return config.items.filter(
    (item) => item.enabled && item.logoUrl && item.placements[placement],
  );
}

/** @deprecated Prefer getPartnersForPlacement("strip") */
export async function getEnabledPartners(): Promise<PartnerItem[]> {
  return getPartnersForPlacement("strip");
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
