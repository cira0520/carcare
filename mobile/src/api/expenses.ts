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
        vehicleId: "demo-v1",
        vehicleMake: "BMW",
        vehicleModel: "520d",
        spentAt: new Date().toISOString().slice(0, 10),
        category: "fuel",
        amount: 68,
        currency: "EUR",
        note: "Demo fuel fill",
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
