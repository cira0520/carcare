import { computeHistoryTrust } from "@/features/service-book/verification";
import { maskVin } from "./token";
import type { PublicPassport } from "./service";

export const DEMO_PASSPORT_TOKEN_BMW = "demo-bmw";
export const DEMO_PASSPORT_TOKEN_FOCUS = "demo-focus";

export type DemoPassportVehicleKey = "bmw" | "focus";

const DEMO_TOKEN_ALIASES: Record<string, DemoPassportVehicleKey> = {
  [DEMO_PASSPORT_TOKEN_BMW]: "bmw",
  [DEMO_PASSPORT_TOKEN_FOCUS]: "focus",
  "demo-demo-bmw": "bmw",
  "demo-demo-focus": "focus",
};

export function isDemoPassportToken(token: string): boolean {
  return token in DEMO_TOKEN_ALIASES;
}

export function demoPassportTokenForVehicle(
  vehicleKey: DemoPassportVehicleKey,
): string {
  return vehicleKey === "bmw" ? DEMO_PASSPORT_TOKEN_BMW : DEMO_PASSPORT_TOKEN_FOCUS;
}

function buildDemoPassport(
  token: string,
  vehicleKey: DemoPassportVehicleKey,
): PublicPassport {
  if (vehicleKey === "bmw") {
    const services = [
      {
        id: "demo-s1",
        type: "oil",
        servedAt: "2026-03-12",
        odometerKm: 122_700,
        workshop: "Northside Motors",
        notes: "Engine oil 5W-30 LL-04, oil filter, cabin filter. Workshop invoice attached.",
        costTotal: "240.00",
        currency: "EUR",
        verificationStatus: "workshop_confirmed",
        parts: [
          { name: "Oil filter", partNumber: "11428575211" },
          { name: "Cabin filter", partNumber: "64316835402" },
        ],
        imageCount: 3,
      },
      {
        id: "demo-s2",
        type: "brakes",
        servedAt: "2025-11-02",
        odometerKm: 118_200,
        workshop: "Northside Motors",
        notes: "Front brake pads and discs replaced. Test drive OK.",
        costTotal: "310.00",
        currency: "EUR",
        verificationStatus: "workshop_confirmed",
        parts: [{ name: "Front pad set", partNumber: "34116861244" }],
        imageCount: 2,
      },
      {
        id: "demo-s3",
        type: "major_service",
        servedAt: "2025-05-18",
        odometerKm: 112_400,
        workshop: "BMW Partner Workshop",
        notes: "Annual inspection, brake fluid, software update, full vehicle check.",
        costTotal: "485.00",
        currency: "EUR",
        verificationStatus: "workshop_confirmed",
        parts: [{ name: "Brake fluid DOT 4", partNumber: null }],
        imageCount: 4,
      },
      {
        id: "demo-s4",
        type: "tires",
        servedAt: "2024-10-06",
        odometerKm: 105_800,
        workshop: "Tire Hub",
        notes: "Four winter tires mounted and balanced. TPMS reset.",
        costTotal: "620.00",
        currency: "EUR",
        verificationStatus: "receipt",
        parts: [{ name: "Michelin Alpin 6", partNumber: "225/55 R17" }],
        imageCount: 1,
      },
      {
        id: "demo-s5",
        type: "filters",
        servedAt: "2024-03-22",
        odometerKm: 98_600,
        workshop: "Northside Motors",
        notes: "Air and fuel filters replaced during scheduled service.",
        costTotal: "95.00",
        currency: "EUR",
        verificationStatus: "workshop_confirmed",
        parts: [],
        imageCount: 1,
      },
      {
        id: "demo-s6",
        type: "small_service",
        servedAt: "2023-09-14",
        odometerKm: 91_200,
        workshop: "BMW Partner Workshop",
        notes: "Pre-purchase inspection documented at 91,200 km.",
        costTotal: "120.00",
        currency: "EUR",
        verificationStatus: "workshop_confirmed",
        parts: [],
        imageCount: 2,
      },
    ];

    const trust = computeHistoryTrust(services.map((s) => s.verificationStatus));

    return {
      token,
      demoVehicleKey: "bmw",
      vehicle: {
        make: "BMW",
        model: "520d",
        year: 2019,
        engine: "2.0 L TwinPower Diesel",
        bodyType: "sedan",
        fuel: "diesel",
        transmission: "automatic",
        powerHp: 190,
        vinMasked: maskVin("WBADEMO520D00001"),
        currentKm: 124_500,
        photoUrl: "/demo/bmw-520d.jpg",
      },
      services,
      mileageLog: [
        { date: "2026-08-01", km: 124_500, label: "current" },
        { date: "2026-03-12", km: 122_700, label: "oil" },
        { date: "2025-11-02", km: 118_200, label: "brakes" },
        { date: "2025-05-18", km: 112_400, label: "major_service" },
        { date: "2024-10-06", km: 105_800, label: "tires" },
        { date: "2024-03-22", km: 98_600, label: "filters" },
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
        {
          id: "demo-r2",
          type: "brakes",
          title: null,
          triggerMode: "km",
          dueDate: null,
          dueKm: 135_000,
          urgency: "upcoming",
        },
      ],
      trust,
    };
  }

  const services = [
    {
      id: "demo-f1",
      type: "brakes",
      servedAt: "2019-06-10",
      odometerKm: 48_200,
      workshop: "City Garage",
      notes: "Front pads and discs. Workshop confirmed on CarCare.",
      costTotal: "290.00",
      currency: "EUR",
      verificationStatus: "workshop_confirmed",
      parts: [],
      imageCount: 2,
    },
    {
      id: "demo-f2",
      type: "major_service",
      servedAt: "2021-04-15",
      odometerKm: 52_800,
      workshop: "Certified VW Workshop",
      notes: "Scheduled major service with filters and fluids — documented with invoice.",
      costTotal: "540.00",
      currency: "EUR",
      verificationStatus: "workshop_confirmed",
      parts: [{ name: "Service kit", partNumber: null }],
      imageCount: 3,
    },
    {
      id: "demo-f3",
      type: "tires",
      servedAt: "2023-11-08",
      odometerKm: 58_900,
      workshop: "Tire Hub",
      notes: "All-season tires fitted. Receipt uploaded.",
      costTotal: "380.00",
      currency: "EUR",
      verificationStatus: "receipt",
      parts: [],
      imageCount: 1,
    },
    {
      id: "demo-f4",
      type: "small_service",
      servedAt: "2025-08-18",
      odometerKm: 61_700,
      workshop: "City Garage",
      notes: "Inspection, bulbs, fluids. Ready for next 1,800 km.",
      costTotal: "160.00",
      currency: "EUR",
      verificationStatus: "workshop_confirmed",
      parts: [],
      imageCount: 1,
    },
  ];

  const trust = computeHistoryTrust(services.map((s) => s.verificationStatus));

  return {
    token,
    demoVehicleKey: "focus",
    vehicle: {
      make: "Volkswagen",
      model: "Golf",
      year: 2018,
      engine: "1.5 TSI",
      bodyType: "hatchback",
      fuel: "petrol",
      transmission: "manual",
      powerHp: 150,
      vinMasked: maskVin("WVWZZZ1KZAW000001"),
      currentKm: 61_700,
      photoUrl: "/demo/vw-golf.svg",
    },
    services,
    mileageLog: [
      { date: "2026-08-01", km: 61_700, label: "current" },
      { date: "2025-08-18", km: 61_700, label: "small_service" },
      { date: "2023-11-08", km: 58_900, label: "tires" },
      { date: "2021-04-15", km: 52_800, label: "major_service" },
      { date: "2019-06-10", km: 48_200, label: "brakes" },
    ],
    reminders: [
      {
        id: "demo-r3",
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

export function listDemoPassportVehicles(): DemoPassportVehicleKey[] {
  return ["bmw", "focus"];
}
