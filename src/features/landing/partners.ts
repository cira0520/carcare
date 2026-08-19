import { eq } from "drizzle-orm";
import { unstable_noStore as noStore } from "next/cache";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";
import {
  normalizePartnerItem,
  parsePartnersConfig,
  selectPartnersForPlacement,
  type PartnerItem,
  type PartnerPlacement,
  type PartnersConfig,
  PARTNERS_SETTINGS_KEY,
} from "./partners-config";

export {
  newPartnerId,
  normalizePlacements,
  parsePartnersConfig,
  placementsFromFormData,
  selectPartnersForPlacement,
  PARTNER_PLACEMENTS,
  PARTNERS_CACHE_TAG,
  PARTNERS_SETTINGS_KEY,
} from "./partners-config";
export type {
  PartnerItem,
  PartnerPlacement,
  PartnerPlacements,
  PartnersConfig,
} from "./partners-config";

const EMPTY: PartnersConfig = { items: [] };

async function readPartnersConfigFromDb(): Promise<PartnersConfig> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, PARTNERS_SETTINGS_KEY))
      .limit(1);
    return parsePartnersConfig(rows[0]?.valueJson);
  } catch {
    return { ...EMPTY, items: [] };
  }
}

export async function getPartnersConfig(): Promise<PartnersConfig> {
  // Landing + /app are statically generated; without this, admin adds stay
  // invisible until the next full rebuild.
  noStore();
  return readPartnersConfigFromDb();
}

/** Enabled partners for a specific public placement. */
export async function getPartnersForPlacement(
  placement: PartnerPlacement,
): Promise<PartnerItem[]> {
  const config = await getPartnersConfig();
  return selectPartnersForPlacement(config.items, placement);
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
      normalizePartnerItem(
        {
          ...item,
          sortOrder: typeof item.sortOrder === "number" ? item.sortOrder : i,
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
