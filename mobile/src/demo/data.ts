import type {
  AdvisorPanel,
  PassportState,
  ServiceRecord,
  Vehicle,
} from "../api/vehicles";
import type { MobileUser } from "../api/auth";

export const DEMO_TOKEN = "demo";

export const demoUser: MobileUser = {
  id: "demo-user",
  email: "demo@carcaredigital.com",
  name: "Demo User",
  locale: "en",
  theme: "dark",
  plan: "pro",
};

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
    make: "Ford",
    model: "Focus",
    year: 2016,
    fuel: "Petrol",
    transmission: "Manual",
    vin: "WF0DEMOFOCUS0001",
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
      workshop: "Auto Servis Novi",
      notes: "Oil + filters",
      costTotal: "240",
      currency: "EUR",
    },
    {
      id: "s2",
      type: "brakes",
      servedAt: "2025-11-02",
      odometerKm: 118200,
      workshop: "Auto Servis Novi",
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
      make: "Ford",
      model: "Focus",
      year: 2016,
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

export function getDemoPassport(vehicleId: string): PassportState {
  return {
    enabled: true,
    token: `demo-${vehicleId}`,
    publicUrl: `https://carcaredigital.com/p/demo-${vehicleId}`,
    qrDataUrl:
      "data:image/svg+xml;utf8," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" fill="#fff"/><rect x="24" y="24" width="56" height="56" fill="#0a1017"/><rect x="160" y="24" width="56" height="56" fill="#0a1017"/><rect x="24" y="160" width="56" height="56" fill="#0a1017"/><rect x="96" y="96" width="48" height="48" fill="#2563eb"/></svg>`,
      ),
  };
}

export function getDemoAdvisor(): AdvisorPanel {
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
      plan: "pro",
      used: 24,
      limit: 1000,
      remaining: 976,
    },
  };
}

export function pickDemoAdvisorReply(question: string): string {
  const lower = question.toLowerCase();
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
