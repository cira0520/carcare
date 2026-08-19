import { randomUUID } from "crypto";

export const PARTNERS_SETTINGS_KEY = "landing.partners";
export const PARTNERS_CACHE_TAG = "landing-partners";

export const PARTNER_PLACEMENTS = [
  "strip",
  "dashboard",
  "vin",
  "footer",
] as const;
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
  dashboard: true,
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

function placementFlag(value: unknown): boolean {
  if (value === false || value === "false" || value === "0" || value === 0) {
    return false;
  }
  if (value === true || value === "true" || value === "1" || value === "on") {
    return true;
  }
  // Missing key on a partial object → keep the historical default (show).
  return true;
}

export function normalizePlacements(raw: unknown): PartnerPlacements {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_PLACEMENTS };
  }
  const row = raw as Record<string, unknown>;
  // Legacy items without placements → show everywhere (matches mockup intent).
  const hasAnyKey = PARTNER_PLACEMENTS.some((key) => key in row);
  if (!hasAnyKey) return { ...DEFAULT_PLACEMENTS };
  return {
    strip: placementFlag(row.strip),
    dashboard: placementFlag(row.dashboard),
    vin: placementFlag(row.vin),
    footer: placementFlag(row.footer),
  };
}

/** Read placement checkboxes from a multipart admin form. */
export function placementsFromFormData(formData: FormData): PartnerPlacements {
  const checked = (name: string) =>
    formData.get(name) === "1" || formData.get(name) === "on";
  return {
    strip: checked("placement_strip"),
    dashboard: checked("placement_dashboard"),
    vin: checked("placement_vin"),
    footer: checked("placement_footer"),
  };
}

export function normalizePartnerItem(
  raw: unknown,
  index: number,
): PartnerItem | null {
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
    href: normalizeHref(typeof row.href === "string" ? row.href : null),
    blurb: blurbRaw ? blurbRaw.slice(0, 160) : null,
    sortOrder,
    enabled: row.enabled !== false,
    placements: normalizePlacements(row.placements),
  };
}

export function parsePartnersConfig(
  raw: string | null | undefined,
): PartnersConfig {
  if (!raw) return { ...EMPTY, items: [] };
  try {
    const parsed = JSON.parse(raw) as { items?: unknown };
    const items = Array.isArray(parsed?.items)
      ? parsed.items
          .map((item, i) => normalizePartnerItem(item, i))
          .filter((item): item is PartnerItem => Boolean(item))
          .sort(
            (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
          )
      : [];
    return { items };
  } catch {
    return { ...EMPTY, items: [] };
  }
}

export function selectPartnersForPlacement(
  items: PartnerItem[],
  placement: PartnerPlacement,
): PartnerItem[] {
  return items.filter(
    (item) => item.enabled && item.logoUrl && item.placements[placement],
  );
}

export function newPartnerId(): string {
  return randomUUID();
}
