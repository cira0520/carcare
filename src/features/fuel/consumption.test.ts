import { describe, expect, it } from "vitest";
import type { FuelLog } from "@/lib/db/schema/fuel-logs";
import { buildFuelLogViews, summarizeFuelLogs } from "./consumption";

function log(
  overrides: Partial<FuelLog> & { odometerKm: number; liters: string },
): FuelLog {
  return {
    id: `id-${overrides.odometerKm}`,
    vehicleId: "vehicle-1",
    filledAt: "2026-01-01",
    pricePerLiter: "1.500",
    totalCost: "75.00",
    currency: "EUR",
    fuelType: "diesel",
    isFullTank: true,
    missedFillUp: false,
    station: null,
    note: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as FuelLog;
}

describe("buildFuelLogViews", () => {
  it("measures litres per 100 km between two full tanks", () => {
    const views = buildFuelLogViews([
      log({ odometerKm: 100_000, liters: "50.00" }),
      log({ odometerKm: 100_500, liters: "40.00", totalCost: "60.00" }),
    ]);

    // Newest first: 40 L over 500 km.
    expect(views[0].distanceKm).toBe(500);
    expect(views[0].consumptionL100).toBe(8);
  });

  it("leaves the first fill-up unmeasured", () => {
    const views = buildFuelLogViews([
      log({ odometerKm: 100_000, liters: "50.00" }),
      log({ odometerKm: 100_500, liters: "40.00" }),
    ]);

    expect(views[1].consumptionL100).toBeNull();
  });

  it("counts partial fills toward the enclosing window", () => {
    const views = buildFuelLogViews([
      log({ odometerKm: 200_000, liters: "45.00" }),
      log({ odometerKm: 200_300, liters: "20.00", isFullTank: false }),
      log({ odometerKm: 200_600, liters: "30.00" }),
    ]);

    // (20 + 30) L over 600 km.
    expect(views[0].distanceKm).toBe(600);
    expect(views[0].consumptionL100).toBe(8.33);
  });

  it("reports nothing when a fill-up was missed", () => {
    const views = buildFuelLogViews([
      log({ odometerKm: 300_000, liters: "45.00" }),
      log({ odometerKm: 300_700, liters: "40.00", missedFillUp: true }),
    ]);

    expect(views[0].consumptionL100).toBeNull();
  });

  it("ignores a non-increasing odometer instead of dividing by zero", () => {
    const views = buildFuelLogViews([
      log({ odometerKm: 400_000, liters: "45.00" }),
      log({ odometerKm: 400_000, liters: "40.00" }),
    ]);

    expect(views[0].consumptionL100).toBeNull();
    expect(
      views.every((v) => Number.isFinite(v.consumptionL100 ?? 0)),
    ).toBe(true);
  });
});

describe("summarizeFuelLogs", () => {
  it("weights the average by distance, not by entry count", () => {
    const views = buildFuelLogViews([
      log({ odometerKm: 400_000, liters: "40.00" }),
      // 40 L over 400 km => 10 L/100 km
      log({ odometerKm: 400_400, liters: "40.00", totalCost: "60.00" }),
      // 30 L over 600 km => 5 L/100 km
      log({ odometerKm: 401_000, liters: "30.00", totalCost: "45.00" }),
    ]);

    const summary = summarizeFuelLogs(views);

    // 70 L over 1000 km — an unweighted mean would wrongly give 7.5.
    expect(summary.measuredDistanceKm).toBe(1000);
    expect(summary.avgConsumptionL100).toBe(7);
    expect(summary.bestConsumptionL100).toBe(5);
    expect(summary.worstConsumptionL100).toBe(10);
  });

  it("returns null averages when no window has closed", () => {
    const summary = summarizeFuelLogs(
      buildFuelLogViews([log({ odometerKm: 500_000, liters: "45.00" })]),
    );

    expect(summary.entries).toBe(1);
    expect(summary.avgConsumptionL100).toBeNull();
    expect(summary.avgCostPerKm).toBeNull();
    expect(summary.totalLiters).toBe(45);
  });
});
