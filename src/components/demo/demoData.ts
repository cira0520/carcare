/** Sample data for the interactive /demo experience (Pro plan showcase). */

export const DEMO_PLAN = "Pro" as const;
export const DEMO_PLAN_PRICE = "9.99";

export const DEMO_VIN = "WBADEMO520D00001";

export type DemoVinResult = {
  make: string;
  model: string;
  year: number;
  fuel: string;
  transmission: string;
  engine: string;
  bodyClass: string;
  plantCountry: string;
  partial: boolean;
};

export function mockVinDecode(vin: string): DemoVinResult | null {
  const normalized = vin.replace(/\s/g, "").toUpperCase();
  if (normalized.length !== 17) return null;
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(normalized)) return null;

  if (normalized.startsWith("WBA") || normalized === DEMO_VIN) {
    return {
      make: "BMW",
      model: "520d",
      year: 2019,
      fuel: "Diesel",
      transmission: "Automatic",
      engine: "2.0 L",
      bodyClass: "Sedan",
      plantCountry: "Germany",
      partial: false,
    };
  }

  if (normalized.startsWith("WF0") || normalized.startsWith("1FA")) {
    return {
      make: "Ford",
      model: "Focus",
      year: 2016,
      fuel: "Petrol",
      transmission: "Manual",
      engine: "1.5 L",
      bodyClass: "Hatchback",
      plantCountry: "Germany",
      partial: true,
    };
  }

  return {
    make: "Sample",
    model: "Vehicle",
    year: 2020,
    fuel: "Petrol",
    transmission: "Automatic",
    engine: "—",
    bodyClass: "Passenger car",
    plantCountry: "—",
    partial: true,
  };
}

export const DEMO_FUEL_LOGS = [
  {
    id: "f1",
    vehicle: "BMW 520d",
    date: "28 Mar 2026",
    liters: 52.4,
    pricePerLiter: 1.64,
    total: 86,
    odometer: 124500,
    consumption: 6.2,
  },
  {
    id: "f2",
    vehicle: "BMW 520d",
    date: "14 Mar 2026",
    liters: 48.1,
    pricePerLiter: 1.62,
    total: 78,
    odometer: 123900,
    consumption: 6.4,
  },
  {
    id: "f3",
    vehicle: "Ford Focus",
    date: "02 Mar 2026",
    liters: 38.0,
    pricePerLiter: 1.59,
    total: 60,
    odometer: 61700,
    consumption: 5.8,
  },
];

export const DEMO_MARKETPLACE_LISTING = {
  title: "BMW 520d · 2019 · 124,500 km",
  price: "€18,900",
  tier: "certified" as const,
  status: "published" as const,
  views: 142,
  inquiries: 6,
  description:
    "Full CarCare service history, digital passport, and certified inspection badge. One owner, complete PDF report available.",
};

export const DEMO_ASSISTANT_REPLIES: Record<string, string> = {
  default:
    "Based on your BMW 520d records: last oil change at 122,700 km. Plan the next service before 130,000 km or within 3 months.",
  vin: "VIN WBADEMO520D00001 decodes to BMW 520d (2019, diesel). NHTSA data confirms body style and plant — edit any field after decode in the real app.",
  pdf: "Pro includes PDF vehicle reports: service timeline, expenses, fuel consumption, and document checklist — ready for buyers or insurers.",
  marketplace:
    "Your Pro plan unlocks Certified marketplace listings with the CarCare Verified badge and AI listing copy assistant.",
};

export const PRO_ENTITLEMENTS = [
  { key: "vehicles", value: "999" },
  { key: "ai", value: "1000" },
  { key: "storage", value: "20 GB" },
  { key: "pdf", value: "yes" },
  { key: "marketplace", value: "certified" },
  { key: "passport", value: "yes" },
  { key: "vin", value: "yes" },
  { key: "fuel", value: "yes" },
] as const;
