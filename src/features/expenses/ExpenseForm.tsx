"use client";

import { useActionState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
} from "@/lib/db/constants/expenses";
import type { Expense } from "@/lib/db/schema/expenses";
import {
  createExpenseAction,
  updateExpenseAction,
  type ExpenseActionState,
} from "./actions";

const initialState: ExpenseActionState = { ok: false };

type VehicleOption = {
  id: string;
  make: string;
  model: string;
};

type ExpenseFormProps = {
  mode: "create" | "edit";
  vehicles: VehicleOption[];
  defaultVehicleId?: string;
  expense?: Expense;
  returnTo?: "expenses" | "vehicle";
};

export function ExpenseForm({
  mode,
  vehicles,
  defaultVehicleId,
  expense,
  returnTo = "expenses",
}: ExpenseFormProps) {
  const t = useTranslations("expenses");
  const locale = useLocale();
  const action = mode === "create" ? createExpenseAction : updateExpenseAction;
  const [state, formAction, pending] = useActionState(action, initialState);

  const vehicleId =
    expense?.vehicleId ?? defaultVehicleId ?? vehicles[0]?.id ?? "";

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="returnTo" value={returnTo} />
      {expense ? (
        <input type="hidden" name="expenseId" value={expense.id} />
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="vehicleId" className="text-sm font-medium text-foreground">
          {t("fields.vehicle")}
        </label>
        <select
          id="vehicleId"
          name="vehicleId"
          required
          defaultValue={vehicleId}
          disabled={vehicles.length === 1}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent disabled:opacity-70"
        >
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>
              {v.make} {v.model}
            </option>
          ))}
        </select>
        {vehicles.length === 1 ? (
          <input type="hidden" name="vehicleId" value={vehicleId} />
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="spentAt" className="text-sm font-medium text-foreground">
            {t("fields.date")}
          </label>
          <input
            id="spentAt"
            name="spentAt"
            type="date"
            required
            defaultValue={
              expense?.spentAt ?? new Date().toISOString().slice(0, 10)
            }
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="category"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.category")}
          </label>
          <select
            id="category"
            name="category"
            defaultValue={expense?.category ?? "fuel"}
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="amount" className="text-sm font-medium text-foreground">
            {t("fields.amount")}
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            defaultValue={expense?.amount ?? ""}
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="currency"
            className="text-sm font-medium text-foreground"
          >
            {t("fields.currency")}
          </label>
          <select
            id="currency"
            name="currency"
            defaultValue={expense?.currency ?? "EUR"}
            className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
          >
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="note" className="text-sm font-medium text-foreground">
          {t("fields.note")}
        </label>
        <textarea
          id="note"
          name="note"
          rows={3}
          defaultValue={expense?.note ?? ""}
          placeholder={t("notePlaceholder")}
          className="rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
        />
      </div>

      {state.error ? (
        <p
          className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending || vehicles.length === 0}
        className="w-fit rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-60"
      >
        {pending
          ? t("saving")
          : mode === "create"
            ? t("createSubmit")
            : t("editSubmit")}
      </button>
    </form>
  );
}
