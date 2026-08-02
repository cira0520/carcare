import { z } from "zod";
import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
} from "@/lib/db/schema/expenses";

export const expenseInputSchema = z.object({
  vehicleId: z.string().uuid(),
  spentAt: z.string().min(1),
  category: z.enum(EXPENSE_CATEGORIES),
  amount: z.coerce.number().positive().max(10_000_000),
  currency: z.enum(CURRENCIES),
  note: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ExpenseInput = z.infer<typeof expenseInputSchema>;
