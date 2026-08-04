import type { FuelLog } from "@/lib/db/schema/fuel-logs";

export type FuelLogView = {
  id: string;
  vehicleId: string;
  filledAt: string;
  odometerKm: number;
  liters: number;
  pricePerLiter: number | null;
  totalCost: number;
  currency: string;
  fuelType: string;
  isFullTank: boolean;
  missedFillUp: boolean;
  station: string | null;
  note: string | null;
  /** Distance since the previous full tank, when it can be established. */
  distanceKm: number | null;
  /** Litres per 100 km for this window (null until a window closes). */
  consumptionL100: number | null;
  /** Currency cost per kilometre for this window. */
  costPerKm: number | null;
};

export type FuelSummary = {
  entries: number;
  totalLiters: number;
  totalCost: number;
  currency: string;
  /** Distance covered by closed consumption windows only. */
  measuredDistanceKm: number;
  avgConsumptionL100: number | null;
  bestConsumptionL100: number | null;
  worstConsumptionL100: number | null;
  avgPricePerLiter: number | null;
  avgCostPerKm: number | null;
};

function toNumber(value: string | number | null): number {
  if (value === null) return 0;
  return typeof value === "number" ? value : Number(value);
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

/**
 * Full-to-full consumption: a window opens at one full tank and closes at the
 * next, and every litre added in between (including partial fills) counts
 * toward it. Windows containing a missed fill-up or a non-increasing odometer
 * are left unmeasured rather than reported as an implausible figure.
 */
export function buildFuelLogViews(logs: FuelLog[]): FuelLogView[] {
  // Oldest first so each entry can look back at the previous full tank.
  const ordered = [...logs].sort((a, b) => {
    if (a.odometerKm !== b.odometerKm) return a.odometerKm - b.odometerKm;
    return a.filledAt.localeCompare(b.filledAt);
  });

  const views: FuelLogView[] = [];

  let windowStartOdometer: number | null = null;
  let litersInWindow = 0;
  let windowBroken = false;

  for (const log of ordered) {
    const liters = toNumber(log.liters);
    const totalCost = toNumber(log.totalCost);

    let distanceKm: number | null = null;
    let consumptionL100: number | null = null;
    let costPerKm: number | null = null;

    litersInWindow += liters;

    if (log.isFullTank) {
      if (
        windowStartOdometer !== null &&
        !windowBroken &&
        !log.missedFillUp &&
        log.odometerKm > windowStartOdometer
      ) {
        distanceKm = log.odometerKm - windowStartOdometer;
        if (litersInWindow > 0) {
          consumptionL100 = round((litersInWindow / distanceKm) * 100, 2);
          costPerKm = round(totalCost / distanceKm, 4);
        }
      }

      // Close the window and start the next one at this full tank.
      windowStartOdometer = log.odometerKm;
      litersInWindow = 0;
      windowBroken = log.missedFillUp;
    } else if (log.missedFillUp) {
      windowBroken = true;
    }

    views.push({
      id: log.id,
      vehicleId: log.vehicleId,
      filledAt: log.filledAt,
      odometerKm: log.odometerKm,
      liters: round(liters, 2),
      pricePerLiter:
        log.pricePerLiter === null ? null : round(toNumber(log.pricePerLiter), 3),
      totalCost: round(totalCost, 2),
      currency: log.currency,
      fuelType: log.fuelType,
      isFullTank: log.isFullTank,
      missedFillUp: log.missedFillUp,
      station: log.station,
      note: log.note,
      distanceKm,
      consumptionL100,
      costPerKm,
    });
  }

  // Newest first for display.
  return views.reverse();
}

export function summarizeFuelLogs(views: FuelLogView[]): FuelSummary {
  const measured = views.filter(
    (v) => v.consumptionL100 !== null && v.distanceKm !== null,
  );

  const totalLiters = views.reduce((sum, v) => sum + v.liters, 0);
  const totalCost = views.reduce((sum, v) => sum + v.totalCost, 0);
  const measuredDistanceKm = measured.reduce(
    (sum, v) => sum + (v.distanceKm ?? 0),
    0,
  );
  const measuredLiters = measured.reduce(
    (sum, v) => sum + (v.distanceKm! * v.consumptionL100!) / 100,
    0,
  );

  const consumptions = measured.map((v) => v.consumptionL100!);
  const prices = views
    .map((v) => v.pricePerLiter)
    .filter((p): p is number => p !== null && p > 0);

  return {
    entries: views.length,
    totalLiters: round(totalLiters, 2),
    totalCost: round(totalCost, 2),
    currency: views[0]?.currency ?? "EUR",
    measuredDistanceKm,
    // Weighted by distance so long windows are not outvoted by short ones.
    avgConsumptionL100:
      measuredDistanceKm > 0
        ? round((measuredLiters / measuredDistanceKm) * 100, 2)
        : null,
    bestConsumptionL100: consumptions.length ? Math.min(...consumptions) : null,
    worstConsumptionL100: consumptions.length ? Math.max(...consumptions) : null,
    avgPricePerLiter: prices.length
      ? round(prices.reduce((a, b) => a + b, 0) / prices.length, 3)
      : null,
    avgCostPerKm:
      measuredDistanceKm > 0
        ? round(
            measured.reduce((sum, v) => sum + v.totalCost, 0) /
              measuredDistanceKm,
            4,
          )
        : null,
  };
}
