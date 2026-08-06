import { apiFetch, getToken } from "./client";
import { DEMO_TOKEN } from "../demo/data";

export type Expense = {
  id: string;
  vehicleId: string;
  vehicleMake?: string;
  vehicleModel?: string;
  spentAt: string;
  category: string;
  amount: number;
  currency: string;
  note: string | null;
};

async function isDemo() {
  return (await getToken()) === DEMO_TOKEN;
}

export async function listExpenses(vehicleId?: string) {
  if (await isDemo()) {
    return [
      {
        id: "demo-exp-1",
        vehicleId: "demo-bmw",
        vehicleMake: "BMW",
        vehicleModel: "520d",
        spentAt: "2026-03-28",
        category: "fuel",
        amount: 86,
        currency: "EUR",
        note: "OMV fill-up",
      },
      {
        id: "demo-exp-2",
        vehicleId: "demo-bmw",
        vehicleMake: "BMW",
        vehicleModel: "520d",
        spentAt: "2026-03-12",
        category: "service",
        amount: 240,
        currency: "EUR",
        note: "Oil + filters",
      },
      {
        id: "demo-exp-3",
        vehicleId: "demo-focus",
        vehicleMake: "Ford",
        vehicleModel: "Focus",
        spentAt: "2026-02-01",
        category: "insurance",
        amount: 420,
        currency: "EUR",
        note: "Annual renewal",
      },
    ] satisfies Expense[];
  }
  const q = vehicleId ? `?vehicleId=${encodeURIComponent(vehicleId)}` : "";
  return apiFetch<Expense[]>(`/api/v1/expenses${q}`);
}

export async function createExpense(input: {
  vehicleId: string;
  spentAt: string;
  category: string;
  amount: number;
  currency?: string;
  note?: string;
}) {
  if (await isDemo()) {
    return {
      id: `demo-exp-${Date.now()}`,
      ...input,
      currency: input.currency || "EUR",
      note: input.note || null,
    } satisfies Expense;
  }
  return apiFetch<Expense>("/api/v1/expenses", {
    method: "POST",
    body: JSON.stringify({
      currency: "EUR",
      ...input,
    }),
  });
}
