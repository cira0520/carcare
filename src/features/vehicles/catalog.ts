import catalogData from "@/features/vehicles/data/mobile-de-catalog.json";

export type CatalogModel = {
  name: string;
  key?: string;
  engines: string[];
};

export type CatalogMake = {
  name: string;
  key?: string;
  models: CatalogModel[];
};

export type CatalogCategory = {
  key: string;
  name: string;
};

/**
 * Vehicle body types from mobile.de Car categories.
 */
export const BODY_TYPES = [
  "Limousine",
  "EstateCar",
  "OffRoad",
  "SmallCar",
  "SportsCar",
  "Cabrio",
  "Van",
  "OtherCar",
] as const;

export type BodyType = (typeof BODY_TYPES)[number];

/**
 * Common engine labels used when a model has no curated engine list.
 * mobile.de reference data does not publish engine catalogs.
 */
export const FALLBACK_ENGINES = [
  "1.0",
  "1.2",
  "1.4",
  "1.5",
  "1.6",
  "1.8",
  "2.0",
  "2.2",
  "2.5",
  "3.0",
  "3.5",
  "4.0",
  "Electric",
  "Hybrid",
  "PHEV",
  "Other",
] as const;

/**
 * Full make → model catalog sourced from mobile.de public refdata
 * (https://services.mobile.de/refdata/classes/Car/...).
 * Refresh with: node scripts/fetch-mobile-de-catalog.mjs
 */
export const VEHICLE_CATALOG: CatalogMake[] = (
  catalogData.makes as CatalogMake[]
).map((make) => ({
  name: make.name,
  key: make.key,
  models: make.models.map((model) => ({
    name: model.name,
    key: model.key,
    engines: model.engines ?? [],
  })),
}));

export const VEHICLE_CATEGORIES: CatalogCategory[] =
  (catalogData.categories as CatalogCategory[]) ?? [];

export function getModelsForMake(make: string): CatalogModel[] {
  return VEHICLE_CATALOG.find((m) => m.name === make)?.models ?? [];
}

export function getEnginesForModel(make: string, model: string): string[] {
  const engines =
    getModelsForMake(make).find((m) => m.name === model)?.engines ?? [];
  return engines.length > 0 ? engines : [...FALLBACK_ENGINES];
}

export function ensureCatalogOption(
  options: string[],
  current?: string | null,
): string[] {
  if (!current) return options;
  if (options.includes(current)) return options;
  return [current, ...options];
}

export function isBodyType(value: unknown): value is BodyType {
  return (
    typeof value === "string" &&
    (BODY_TYPES as readonly string[]).includes(value)
  );
}
