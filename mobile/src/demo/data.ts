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
  name: "Nikola Demo",
  locale: "en",
  theme: "dark",
  plan: "premium",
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

export function getDemoVehicle(id: string) {
  return demoVehicles.find((v) => v.id === id) || null;
}

export function getDemoServices(vehicleId: string) {
  return servicesByVehicle[vehicleId] || [];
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
      plan: "premium",
      used: 12,
      limit: 300,
      remaining: 288,
    },
  };
}
