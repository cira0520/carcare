import { computeHistoryTrust } from "@/features/service-book/verification";
import { maskVin } from "./token";
import type { PublicPassport } from "./service";

export const DEMO_PASSPORT_TOKEN_BMW = "demo-bmw";
export const DEMO_PASSPORT_TOKEN_FOCUS = "demo-focus";

const DEMO_TOKEN_ALIASES: Record<string, "bmw" | "focus"> = {
  [DEMO_PASSPORT_TOKEN_BMW]: "bmw",
  [DEMO_PASSPORT_TOKEN_FOCUS]: "focus",
  "demo-demo-bmw": "bmw",
  "demo-demo-focus": "focus",
};

export function isDemoPassportToken(token: string): boolean {
  return token in DEMO_TOKEN_ALIASES;
}

function buildDemoPassport(token: string, vehicleKey: "bmw" | "focus"): PublicPassport {
  if (vehicleKey === "bmw") {
    const services = [
      {
        id: "demo-s1",
        type: "oil",
        servedAt: "2026-03-12",
        odometerKm: 122_700,
        workshop: "Auto Servis Novi",
        notes: "Engine oil 5W-30 LL-04, oil filter, cabin filter.",
        costTotal: "240.00",
        currency: "EUR",
        verificationStatus: "workshop",
        parts: [
          { name: "Oil filter", partNumber: "11428575211" },
          { name: "Cabin filter", partNumber: null },
        ],
        imageCount: 2,
      },
      {
        id: "demo-s2",
        type: "brakes",
        servedAt: "2025-11-02",
        odometerKm: 118_200,
        workshop: "Auto Servis Novi",
        notes: "Front brake pads and discs replaced.",
        costTotal: "310.00",
        currency: "EUR",
        verificationStatus: "workshop",
        parts: [{ name: "Front pad set", partNumber: null }],
        imageCount: 1,
      },
      {
        id: "demo-s3",
        type: "small_service",
        servedAt: "2025-05-18",
        odometerKm: 112_400,
        workshop: "BMW Partner Beograd",
        notes: "Annual inspection, brake fluid check, software update.",
        costTotal: "185.00",
        currency: "EUR",
        verificationStatus: "workshop",
        parts: [],
        imageCount: 0,
      },
    ];

    const trust = computeHistoryTrust(services.map((s) => s.verificationStatus));

    return {
      token,
      vehicle: {
        make: "BMW",
        model: "520d",
        year: 2019,
        engine: "2.0 L",
        bodyType: "sedan",
        fuel: "diesel",
        transmission: "automatic",
        powerHp: 190,
        vinMasked: maskVin("WBADEMO520D00001"),
        currentKm: 124_500,
        photoUrl: null,
      },
      services,
      mileageLog: [
        { date: "2026-08-01", km: 124_500, label: "current" },
        { date: "2026-03-12", km: 122_700, label: "oil" },
        { date: "2025-11-02", km: 118_200, label: "brakes" },
        { date: "2025-05-18", km: 112_400, label: "small_service" },
      ],
      reminders: [
        {
          id: "demo-r1",
          type: "oil",
          title: null,
          triggerMode: "km",
          dueDate: null,
          dueKm: 130_000,
          urgency: "due_soon",
        },
      ],
      trust,
    };
  }

  const services = [
    {
      id: "demo-s4",
      type: "brakes",
      servedAt: "2019-06-10",
      odometerKm: 48_200,
      workshop: "City Garage",
      notes: "Front pads and discs.",
      costTotal: "290.00",
      currency: "EUR",
      verificationStatus: "owner",
      parts: [],
      imageCount: 0,
    },
    {
      id: "demo-s5",
      type: "small_service",
      servedAt: "2025-08-18",
      odometerKm: 58_200,
      workshop: "City Garage",
      notes: "Inspection, bulbs, fluids top-up.",
      costTotal: "160.00",
      currency: "EUR",
      verificationStatus: "workshop",
      parts: [],
      imageCount: 1,
    },
  ];

  const trust = computeHistoryTrust(services.map((s) => s.verificationStatus));

  return {
    token,
    vehicle: {
      make: "Ford",
      model: "Focus",
      year: 2016,
      engine: "1.5 L",
      bodyType: "hatchback",
      fuel: "petrol",
      transmission: "manual",
      powerHp: 110,
      vinMasked: maskVin("WF0DEMOFOCUS0001"),
      currentKm: 61_700,
      photoUrl: null,
    },
    services,
    mileageLog: [
      { date: "2026-08-01", km: 61_700, label: "current" },
      { date: "2025-08-18", km: 58_200, label: "small_service" },
      { date: "2019-06-10", km: 48_200, label: "brakes" },
    ],
    reminders: [
      {
        id: "demo-r2",
        type: "brakes",
        title: null,
        triggerMode: "km",
        dueDate: null,
        dueKm: 63_500,
        urgency: "due_soon",
      },
    ],
    trust,
  };
}

export function getDemoPublicPassport(token: string): PublicPassport | null {
  const vehicleKey = DEMO_TOKEN_ALIASES[token];
  if (!vehicleKey) return null;
  return buildDemoPassport(token, vehicleKey);
}
