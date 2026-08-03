import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import {
  createExpense,
  listExpensesForUser,
} from "@/features/expenses/service";
import { expenseInputSchema } from "@/features/expenses/validators";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const url = new URL(request.url);
  const vehicleId = url.searchParams.get("vehicleId") || undefined;
  const limitRaw = url.searchParams.get("limit");
  const limit = limitRaw ? Number(limitRaw) : 100;

  const rows = await listExpensesForUser(user.id, {
    vehicleId,
    limit: Number.isFinite(limit) ? Math.min(limit, 500) : 100,
  });

  return NextResponse.json({
    data: rows.map((row) => ({
      id: row.id,
      vehicleId: row.vehicleId,
      vehicleMake: row.vehicleMake,
      vehicleModel: row.vehicleModel,
      spentAt: String(row.spentAt).slice(0, 10),
      category: row.category,
      amount: Number(row.amount),
      currency: row.currency,
      note: row.note,
    })),
  });
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = expenseInputSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.message);
    }

    const row = await createExpense(user.id, parsed.data);
    return NextResponse.json(
      {
        data: {
          id: row.id,
          vehicleId: row.vehicleId,
          spentAt: String(row.spentAt).slice(0, 10),
          category: row.category,
          amount: Number(row.amount),
          currency: row.currency,
          note: row.note,
        },
      },
      { status: 201 },
    );
  } catch (e) {
    if (e instanceof Error && e.message === "VEHICLE_NOT_FOUND") {
      return jsonError("Vehicle not found", 404, "VEHICLE_NOT_FOUND");
    }
    return jsonError("Server error", 500);
  }
}
