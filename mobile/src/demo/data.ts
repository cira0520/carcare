import type {
  AdvisorPanel,
  PassportState,
  ServiceRecord,
  Vehicle,
} from "../api/vehicles";
import type { MobileUser } from "../api/auth";

export type DemoProfileId = "free" | "plus" | "pro" | "business";

export const DEMO_PROFILE_ORDER: DemoProfileId[] = [
  "free",
  "plus",
  "pro",
  "business",
];

/** @deprecated Legacy token — treated as Pro. */
export const DEMO_TOKEN = "demo";
export const DEMO_TOKEN_PREFIX = "demo:";

export type DemoProfileConfig = {
  id: DemoProfileId;
  plan: string;
  displayName: string;
  priceLabel: string;
  hint: string;
  /** Short one-liner for login demo picker */
  tagline: string;
  vehicleSlots: number;
  aiUsed: number;
  aiLimit: number;
  pdfReports: boolean;
  isWorkshop: boolean;
};

export const DEMO_PROFILES: Record<DemoProfileId, DemoProfileConfig> = {
  free: {
    id: "free",
    plan: "free",
    displayName: "Free",
    priceLabel: "€0",
    hint: "1 vehicle · 10 AI/mo",
    tagline: "1 car · basic AI · start free",
    vehicleSlots: 1,
    aiUsed: 3,
    aiLimit: 10,
    pdfReports: false,
    isWorkshop: false,
  },
  plus: {
    id: "plus",
    plan: "premium",
    displayName: "Plus",
    priceLabel: "€5.99/mo",
    hint: "3 vehicles · PDF reports",
    tagline: "3 cars · PDF reports · more AI",
    vehicleSlots: 3,
    aiUsed: 48,
    aiLimit: 300,
    pdfReports: true,
    isWorkshop: false,
  },
  pro: {
    id: "pro",
    plan: "pro",
    displayName: "Pro",
    priceLabel: "€14.99/mo",
    hint: "Unlimited · full passport",
    tagline: "Unlimited cars · full passport · max AI",
    vehicleSlots: 99,
    aiUsed: 24,
    aiLimit: 1000,
    pdfReports: true,
    isWorkshop: false,
  },
  business: {
    id: "business",
    plan: "business",
    displayName: "Business",
    priceLabel: "€49.99/mo",
    hint: "Workshop portal",
    tagline: "Workshop portal · team · work orders",
    vehicleSlots: 0,
    aiUsed: 40,
    aiLimit: 100,
    pdfReports: true,
    isWorkshop: true,
  },
};

export function demoTokenForProfile(id: DemoProfileId): string {
  return `${DEMO_TOKEN_PREFIX}${id}`;
}

export function isDemoToken(token: string | null | undefined): boolean {
  return token === DEMO_TOKEN || (typeof token === "string" && token.startsWith(DEMO_TOKEN_PREFIX));
}

export function getDemoProfileIdFromToken(
  token: string | null | undefined,
): DemoProfileId {
  if (!token || token === DEMO_TOKEN) return "pro";
  if (!token.startsWith(DEMO_TOKEN_PREFIX)) return "pro";
  const id = token.slice(DEMO_TOKEN_PREFIX.length) as DemoProfileId;
  return DEMO_PROFILES[id] ? id : "pro";
}

export function getDemoProfile(token: string | null | undefined): DemoProfileConfig {
  return DEMO_PROFILES[getDemoProfileIdFromToken(token)];
}

export function getDemoUser(profileId: DemoProfileId): MobileUser {
  const p = DEMO_PROFILES[profileId];
  return {
    id: `demo-user-${profileId}`,
    email:
      profileId === "business"
        ? "demo-workshop@carcaredigital.com"
        : `demo-${profileId}@carcaredigital.com`,
    name: profileId === "business" ? "Demo Workshop" : `Demo ${p.displayName}`,
    locale: "en",
    theme: "dark",
    plan: p.plan,
  };
}

/** @deprecated Use getDemoUser(getDemoProfileIdFromToken(token)). */
export const demoUser = getDemoUser("pro");

export const demoVehicles: Vehicle[] = [
  {
    id: "demo-bmw",
    make: "BMW",
    model: "520d",
    year: 2019,
    fuel: "Diesel",
    transmission: "Automatic",
    vin: "WBADEMO520D00001",
    currentKm: 124500,
    engine: "2.0",
  },
  {
    id: "demo-focus",
    make: "Volkswagen",
    model: "Golf",
    year: 2018,
    fuel: "Petrol",
    transmission: "Manual",
    vin: "WVWZZZ1KZAW000001",
    currentKm: 61700,
    engine: "1.5",
  },
];

const servicesByVehicle: Record<string, ServiceRecord[]> = {
  "demo-bmw": [
    {
      id: "s1",
      type: "oil",
      servedAt: "2026-03-12",
      odometerKm: 122700,
      workshop: "Northside Motors",
      notes: "Oil + filters",
      costTotal: "240",
      currency: "EUR",
    },
    {
      id: "s2",
      type: "brakes",
      servedAt: "2025-11-02",
      odometerKm: 118200,
      workshop: "Northside Motors",
      notes: "Front pads",
      costTotal: "310",
      currency: "EUR",
    },
  ],
  "demo-focus": [
    {
      id: "s3",
      type: "small_service",
      servedAt: "2025-08-18",
      odometerKm: 58200,
      workshop: "City Garage",
      notes: "Inspection + bulbs",
      costTotal: "160",
      currency: "EUR",
    },
  ],
};

export type DemoFuelLog = {
  id: string;
  vehicleId: string;
  filledAt: string;
  liters: number;
  totalCost: number;
  odometerKm: number;
  consumptionL100: number;
};

export const demoFuelLogs: DemoFuelLog[] = [
  {
    id: "demo-fuel-1",
    vehicleId: "demo-bmw",
    filledAt: "2026-03-28",
    liters: 52.4,
    totalCost: 86,
    odometerKm: 124500,
    consumptionL100: 6.2,
  },
  {
    id: "demo-fuel-2",
    vehicleId: "demo-bmw",
    filledAt: "2026-03-14",
    liters: 48.1,
    totalCost: 78,
    odometerKm: 123900,
    consumptionL100: 6.4,
  },
  {
    id: "demo-fuel-3",
    vehicleId: "demo-focus",
    filledAt: "2026-03-02",
    liters: 38,
    totalCost: 60,
    odometerKm: 61700,
    consumptionL100: 5.8,
  },
];

export type DemoVinDecode = {
  make: string;
  model: string;
  year: number;
  fuel: string;
  transmission: string;
  engine: string;
  partial: boolean;
};

export function mockDemoVinDecode(vin: string): DemoVinDecode | null {
  const normalized = vin.replace(/\s/g, "").toUpperCase();
  if (normalized.length !== 17) return null;
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(normalized)) return null;

  if (normalized.startsWith("WBA")) {
    return {
      make: "BMW",
      model: "520d",
      year: 2019,
      fuel: "Diesel",
      transmission: "Automatic",
      engine: "2.0 L",
      partial: false,
    };
  }

  if (normalized.startsWith("WF0")) {
    return {
      make: "Volkswagen",
      model: "Golf",
      year: 2018,
      fuel: "Petrol",
      transmission: "Manual",
      engine: "1.5 L",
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
    partial: true,
  };
}

export const demoMarketplaceListing = {
  title: "BMW 520d · 2019 · 124,500 km",
  priceEur: 18900,
  tier: "certified" as const,
  status: "published" as const,
  views: 142,
  inquiries: 6,
};

export function getDemoVehiclesForProfile(profileId: DemoProfileId) {
  return demoVehicles.slice(0, DEMO_PROFILES[profileId].vehicleSlots);
}

export function getDemoVehicle(id: string) {
  return demoVehicles.find((v) => v.id === id) || null;
}

export function getDemoServices(vehicleId: string) {
  return servicesByVehicle[vehicleId] || [];
}

export function getDemoFuelLogs(vehicleId?: string) {
  if (!vehicleId) return demoFuelLogs;
  return demoFuelLogs.filter((l) => l.vehicleId === vehicleId);
}

function demoPassportToken(vehicleId: string): string {
  if (vehicleId === "demo-bmw") return "demo-bmw";
  if (vehicleId === "demo-focus") return "demo-focus";
  return `demo-${vehicleId}`;
}

function passportPublicPath(token: string, locale: string) {
  return `/${locale}/p/${token}`;
}

function demoWebBase(): string {
  return (
    process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ||
    "https://carcaredigital.com"
  );
}

export function getDemoPassport(vehicleId: string, locale = "en"): PassportState {
  const token = demoPassportToken(vehicleId);
  const base = demoWebBase();
  const publicUrl = `${base}${passportPublicPath(token, locale)}`;

  return {
    enabled: true,
    token,
    publicUrl,
    qrDataUrl: `${base}/api/demo/passport-qr?locale=${locale}&token=${token}`,
  };
}

export function getDemoAdvisor(profileId: DemoProfileId = "pro"): AdvisorPanel {
  const p = DEMO_PROFILES[profileId];
  return {
    messages: [
      {
        id: "m1",
        role: "user",
        content: "When should I book the next service for the BMW?",
        createdAt: new Date().toISOString(),
      },
      {
        id: "m2",
        role: "assistant",
        content:
          "Based on the last oil change at 122,700 km and your current 124,500 km, plan a small service within the next 1,800 km — before longer summer trips.",
        createdAt: new Date().toISOString(),
      },
    ],
    quota: {
      plan: p.plan,
      used: p.aiUsed,
      limit: p.aiLimit,
      remaining: Math.max(0, p.aiLimit - p.aiUsed),
    },
  };
}

export function pickDemoAdvisorReply(question: string, profileId: DemoProfileId = "pro"): string {
  const lower = question.toLowerCase();
  const p = DEMO_PROFILES[profileId];
  if (!p.pdfReports && (lower.includes("pdf") || lower.includes("report"))) {
    return "PDF vehicle reports require Plus or Pro. Upgrade in Billing on the web app.";
  }
  if (lower.includes("vin")) {
    return "VIN WBADEMO520D00001 decodes to BMW 520d (2019, diesel). Pro includes unlimited VIN decode with NHTSA data autofill.";
  }
  if (lower.includes("pdf") || lower.includes("report")) {
    return "Pro unlocks PDF vehicle reports: service timeline, expenses, fuel consumption, and document checklist — ready for buyers.";
  }
  if (lower.includes("market") || lower.includes("sell")) {
    return "Your Pro plan allows Certified marketplace listings with the CarCare Verified badge and AI listing copy assistant.";
  }
  return "Based on your BMW 520d records: last oil change at 122,700 km. Plan the next service before 130,000 km or within 3 months.";
}
