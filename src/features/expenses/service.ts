import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  expenses,
  type Expense,
  type ExpenseCategory,
  type CurrencyCode,
} from "@/lib/db/schema";
import { getVehicleForUser, listVehiclesForUser } from "@/features/vehicles/service";
import { convertAmount, isCurrency } from "./currency";
import type { ExpenseInput } from "./validators";
import { EXPENSE_CATEGORIES } from "@/lib/db/schema/expenses";
import { toBcp47 } from "@/lib/i18n/locale";

export type ExpenseWithVehicle = Expense & {
  vehicleMake: string;
  vehicleModel: string;
};

export type MonthlyBucket = {
  key: string;
  label: string;
  total: number;
};

export type CategoryBucket = {
  category: ExpenseCategory;
  total: number;
};

export type ExpenseAnalytics = {
  displayCurrency: CurrencyCode;
  monthlyTotal: number;
  yearlyTotal: number;
  allTimeTotal: number;
  costPerKm: number | null;
  totalKm: number;
  monthly: MonthlyBucket[];
  yearly: { year: number; total: number }[];
  byCategory: CategoryBucket[];
  count: number;
};

function monthKey(dateStr: string) {
  return dateStr.slice(0, 7);
}

function yearKey(dateStr: string) {
  return Number(dateStr.slice(0, 4));
}

function startOfMonth(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

function startOfYear(d = new Date()) {
  return `${d.getFullYear()}-01-01`;
}

export async function listExpensesForUser(
  userId: string,
  options?: { vehicleId?: string; limit?: number },
): Promise<ExpenseWithVehicle[]> {
  const vehicles = await listVehiclesForUser(userId);
  if (vehicles.length === 0) return [];

  const vehicleMap = new Map(vehicles.map((v) => [v.id, v]));
  let ids = vehicles.map((v) => v.id);
  if (options?.vehicleId) {
    if (!vehicleMap.has(options.vehicleId)) return [];
    ids = [options.vehicleId];
  }

  const db = await getDb();
  const rows = await db
    .select()
    .from(expenses)
    .where(inArray(expenses.vehicleId, ids))
    .orderBy(desc(expenses.spentAt), desc(expenses.createdAt))
    .limit(options?.limit ?? 500);

  return rows.map((row: Expense) => {
    const vehicle = vehicleMap.get(row.vehicleId)!;
    return {
      ...row,
      vehicleMake: vehicle.make,
      vehicleModel: vehicle.model,
    };
  });
}

export async function listExpensesForVehicle(
  userId: string,
  vehicleId: string,
): Promise<Expense[]> {
  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) return [];

  const db = await getDb();
  return db
    .select()
    .from(expenses)
    .where(eq(expenses.vehicleId, vehicleId))
    .orderBy(desc(expenses.spentAt), desc(expenses.createdAt));
}

export async function getExpenseForUser(
  userId: string,
  expenseId: string,
): Promise<Expense | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(expenses)
    .where(eq(expenses.id, expenseId))
    .limit(1);
  const row = rows[0];
  if (!row) return null;

  const vehicle = await getVehicleForUser(userId, row.vehicleId);
  if (!vehicle) return null;
  return row;
}

export async function createExpense(
  userId: string,
  input: ExpenseInput,
): Promise<Expense> {
  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const inserted = await db
    .insert(expenses)
    .values({
      vehicleId: input.vehicleId,
      spentAt: input.spentAt,
      category: input.category,
      amount: String(input.amount),
      currency: input.currency,
      note: input.note?.trim() ? input.note.trim() : null,
    })
    .returning();

  const row = inserted[0];
  if (!row) throw new Error("CREATE_FAILED");
  return row;
}

export async function updateExpense(
  userId: string,
  expenseId: string,
  input: ExpenseInput,
): Promise<Expense | null> {
  const existing = await getExpenseForUser(userId, expenseId);
  if (!existing) return null;

  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const updated = await db
    .update(expenses)
    .set({
      vehicleId: input.vehicleId,
      spentAt: input.spentAt,
      category: input.category,
      amount: String(input.amount),
      currency: input.currency,
      note: input.note?.trim() ? input.note.trim() : null,
    })
    .where(
      and(eq(expenses.id, expenseId), eq(expenses.vehicleId, existing.vehicleId)),
    )
    .returning();

  return updated[0] ?? null;
}

export async function deleteExpense(
  userId: string,
  expenseId: string,
): Promise<{ vehicleId: string } | null> {
  const existing = await getExpenseForUser(userId, expenseId);
  if (!existing) return null;

  const db = await getDb();
  await db.delete(expenses).where(eq(expenses.id, expenseId));
  return { vehicleId: existing.vehicleId };
}

export async function getExpenseAnalytics(
  userId: string,
  options: {
    displayCurrency: CurrencyCode;
    vehicleId?: string;
    locale?: string;
  },
): Promise<ExpenseAnalytics> {
  const vehicles = await listVehiclesForUser(userId);
  const filtered = options.vehicleId
    ? vehicles.filter((v) => v.id === options.vehicleId)
    : vehicles;

  const empty: ExpenseAnalytics = {
    displayCurrency: options.displayCurrency,
    monthlyTotal: 0,
    yearlyTotal: 0,
    allTimeTotal: 0,
    costPerKm: null,
    totalKm: 0,
    monthly: [],
    yearly: [],
    byCategory: EXPENSE_CATEGORIES.map((category) => ({
      category,
      total: 0,
    })),
    count: 0,
  };

  if (filtered.length === 0) return empty;

  const ids = filtered.map((v) => v.id);
  const totalKm = filtered.reduce((sum, v) => sum + v.currentKm, 0);

  const db = await getDb();
  const rows = await db
    .select()
    .from(expenses)
    .where(inArray(expenses.vehicleId, ids))
    .orderBy(expenses.spentAt);

  const toDisplay = (amount: string | number, currency: string) => {
    const code = isCurrency(currency) ? currency : "EUR";
    return convertAmount(Number(amount), code, options.displayCurrency);
  };

  const now = new Date();
  const monthStart = startOfMonth(now);
  const yearStart = startOfYear(now);

  let monthlyTotal = 0;
  let yearlyTotal = 0;
  let allTimeTotal = 0;

  const monthlyMap = new Map<string, number>();
  const yearlyMap = new Map<number, number>();
  const categoryMap = new Map<ExpenseCategory, number>(
    EXPENSE_CATEGORIES.map((c) => [c, 0]),
  );

  // Last 12 months keys
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, 0);
  }

  for (const row of rows) {
    const value = toDisplay(row.amount, row.currency);
    allTimeTotal += value;

    if (row.spentAt >= monthStart) monthlyTotal += value;
    if (row.spentAt >= yearStart) yearlyTotal += value;

    const mk = monthKey(row.spentAt);
    if (monthlyMap.has(mk)) {
      monthlyMap.set(mk, (monthlyMap.get(mk) ?? 0) + value);
    }

    const yk = yearKey(row.spentAt);
    yearlyMap.set(yk, (yearlyMap.get(yk) ?? 0) + value);

    const cat = EXPENSE_CATEGORIES.includes(row.category as ExpenseCategory)
      ? (row.category as ExpenseCategory)
      : null;
    if (cat) {
      categoryMap.set(cat, (categoryMap.get(cat) ?? 0) + value);
    }
  }

  const locale = toBcp47(options.locale ?? "en");
  const monthly: MonthlyBucket[] = Array.from(monthlyMap.entries()).map(
    ([key, total]) => {
      const [y, m] = key.split("-").map(Number);
      const label = new Intl.DateTimeFormat(locale, {
        month: "short",
        year: "2-digit",
      }).format(new Date(y, m - 1, 1));
      return { key, label, total };
    },
  );

  const yearly = Array.from(yearlyMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, total]) => ({ year, total }));

  const byCategory: CategoryBucket[] = EXPENSE_CATEGORIES.map((category) => ({
    category,
    total: categoryMap.get(category) ?? 0,
  }));

  return {
    displayCurrency: options.displayCurrency,
    monthlyTotal,
    yearlyTotal,
    allTimeTotal,
    costPerKm: totalKm > 0 ? allTimeTotal / totalKm : null,
    totalKm,
    monthly,
    yearly,
    byCategory,
    count: rows.length,
  };
}

/** Sum expenses for dashboard (converted to display currency). */
export async function sumExpensesByVehicle(
  vehicleIds: string[],
  displayCurrency: CurrencyCode = "EUR",
): Promise<Map<string, number>> {
  const map = new Map<string, number>();
  if (vehicleIds.length === 0) return map;

  const db = await getDb();
  const rows = await db
    .select({
      vehicleId: expenses.vehicleId,
      amount: expenses.amount,
      currency: expenses.currency,
    })
    .from(expenses)
    .where(inArray(expenses.vehicleId, vehicleIds));

  for (const row of rows) {
    const code = isCurrency(row.currency) ? row.currency : "EUR";
    const value = convertAmount(Number(row.amount), code, displayCurrency);
    map.set(row.vehicleId, (map.get(row.vehicleId) ?? 0) + value);
  }
  return map;
}
