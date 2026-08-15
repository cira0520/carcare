import { listExpensesForVehicle } from "@/features/expenses/service";
import { listFuelLogsForVehicle } from "@/features/fuel/service";
import {
  summarizeFuelLogs,
} from "@/features/fuel/consumption";
import { listServicesForVehicle } from "@/features/service-book/service";
import { getVehicleForUser } from "@/features/vehicles/service";
import { convertAmount, isCurrency } from "@/features/expenses/currency";
import type { CurrencyCode } from "@/lib/db/schema/expenses";

export type VehicleCostAnalytics = {
  currency: string;
  totalCost: number;
  serviceCost: number;
  expenseCost: number;
  fuelCost: number;
  incomplete: boolean;
  costPerKm: number | null;
  fuelCostPerKm: number | null;
  monthlyAverage: number | null;
  yearlyProjected: number | null;
  monthsCovered: number | null;
  fuelAvgLPer100: number | null;
  note: string;
  source: "USER_RECORDS";
};

function earliestDate(dates: string[]): Date | null {
  if (!dates.length) return null;
  return new Date([...dates].sort()[0]!);
}

export async function getVehicleCostAnalytics(
  userId: string,
  vehicleId: string,
  displayCurrency: CurrencyCode = "EUR",
  locale?: string,
): Promise<VehicleCostAnalytics | null> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return null;

  const sr = locale?.startsWith("sr");
  const [expenses, fuels, services] = await Promise.all([
    listExpensesForVehicle(userId, vehicleId),
    listFuelLogsForVehicle(userId, vehicleId),
    listServicesForVehicle(userId, vehicleId),
  ]);

  let expenseCost = 0;
  for (const e of expenses) {
    const code = isCurrency(e.currency) ? e.currency : "EUR";
    expenseCost += convertAmount(Number(e.amount), code, displayCurrency);
  }

  let serviceCost = 0;
  for (const s of services) {
    if (s.costTotal == null) continue;
    const code = isCurrency(s.currency) ? s.currency : "EUR";
    serviceCost += convertAmount(Number(s.costTotal), code, displayCurrency);
  }

  let fuelCost = 0;
  for (const f of fuels) {
    const code = isCurrency(f.currency) ? f.currency : "EUR";
    fuelCost += convertAmount(Number(f.totalCost), code, displayCurrency);
  }

  const fuelSummary = summarizeFuelLogs(fuels);
  const totalCost = expenseCost + serviceCost + fuelCost;
  const incomplete =
    expenses.length === 0 &&
    services.every((s) => s.costTotal == null) &&
    fuels.length === 0;

  const dates = [
    ...expenses.map((e) => String(e.spentAt).slice(0, 10)),
    ...services.map((s) => s.servedAt),
    ...fuels.map((f) => String(f.filledAt).slice(0, 10)),
  ];
  const start = earliestDate(dates);
  let monthsCovered: number | null = null;
  let monthlyAverage: number | null = null;
  let yearlyProjected: number | null = null;
  if (start && totalCost > 0) {
    const months = Math.max(
      1,
      (Date.now() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.4375),
    );
    monthsCovered = Math.round(months * 10) / 10;
    monthlyAverage = totalCost / months;
    yearlyProjected = monthlyAverage * 12;
  }

  const kmBasis = Math.max(vehicle.currentKm, 1);
  const costPerKm = totalCost > 0 ? totalCost / kmBasis : null;
  const fuelCostPerKm =
    fuelSummary.avgCostPerKm != null
      ? fuelSummary.avgCostPerKm
      : fuelCost > 0
        ? fuelCost / kmBasis
        : null;

  return {
    currency: displayCurrency,
    totalCost,
    serviceCost,
    expenseCost,
    fuelCost,
    incomplete,
    costPerKm,
    fuelCostPerKm,
    monthlyAverage,
    yearlyProjected,
    monthsCovered,
    fuelAvgLPer100: fuelSummary.avgConsumptionL100,
    note: sr
      ? "Na osnovu dostupnih zapisa u CarCare Digital — nije kompletna istorija vlasništva osim ako ste uneli sve troškove."
      : "Based on available CarCare Digital records — not a complete ownership history unless you logged all costs.",
    source: "USER_RECORDS",
  };
}
