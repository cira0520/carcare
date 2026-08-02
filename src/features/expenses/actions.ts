"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  createExpense,
  deleteExpense,
  updateExpense,
} from "./service";
import { expenseInputSchema } from "./validators";
import {
  DISPLAY_CURRENCY_COOKIE,
  displayCurrencyCookieOptions,
  isCurrency,
} from "./currency";
import { type CurrencyCode } from "@/lib/db/schema/expenses";

export type ExpenseActionState = {
  ok: boolean;
  error?: string;
};

function rethrowRedirect(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "digest" in error &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  ) {
    throw error;
  }
}

function parseExpenseForm(formData: FormData) {
  return expenseInputSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    spentAt: formData.get("spentAt"),
    category: formData.get("category"),
    amount: formData.get("amount"),
    currency: formData.get("currency") || "EUR",
    note: formData.get("note") || "",
  });
}

export async function createExpenseAction(
  _prev: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const parsed = parseExpenseForm(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    await createExpense(user.id, parsed.data);
    const returnTo = String(formData.get("returnTo") || "");
    if (returnTo === "vehicle") {
      redirect(`/${locale}/app/vehicles/${parsed.data.vehicleId}`);
    }
    redirect(`/${locale}/app/expenses`);
  } catch (error) {
    rethrowRedirect(error);
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function updateExpenseAction(
  _prev: ExpenseActionState,
  formData: FormData,
): Promise<ExpenseActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const expenseId = String(formData.get("expenseId") || "");
  if (!expenseId) return { ok: false, error: "validation" };

  const parsed = parseExpenseForm(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    const updated = await updateExpense(user.id, expenseId, parsed.data);
    if (!updated) return { ok: false, error: "not_found" };
    redirect(`/${locale}/app/expenses`);
  } catch (error) {
    rethrowRedirect(error);
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function deleteExpenseAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const expenseId = String(formData.get("expenseId") || "");
  if (expenseId) {
    await deleteExpense(user.id, expenseId);
  }

  const returnTo = String(formData.get("returnTo") || "expenses");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (returnTo === "vehicle" && vehicleId) {
    redirect(`/${locale}/app/vehicles/${vehicleId}`);
  }
  redirect(`/${locale}/app/expenses`);
}

export async function setDisplayCurrencyAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const raw = String(formData.get("currency") || "EUR");
  const currency: CurrencyCode = isCurrency(raw) ? raw : "EUR";
  const cookieStore = await cookies();
  cookieStore.set(
    DISPLAY_CURRENCY_COOKIE,
    currency,
    displayCurrencyCookieOptions(),
  );

  const vehicleId = String(formData.get("vehicleId") || "");
  if (vehicleId) {
    redirect(`/${locale}/app/expenses?vehicle=${vehicleId}`);
  }
  redirect(`/${locale}/app/expenses`);
}
