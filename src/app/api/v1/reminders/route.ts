import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import {
  createReminder,
  listRemindersForUser,
} from "@/features/maintenance/service";
import { reminderInputSchema } from "@/features/maintenance/validators";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const url = new URL(request.url);
  const vehicleId = url.searchParams.get("vehicleId") || undefined;
  const includeCompleted = url.searchParams.get("includeCompleted") === "1";

  const rows = await listRemindersForUser(user.id, {
    vehicleId,
    includeCompleted,
  });

  return NextResponse.json({
    data: rows.map((row) => ({
      id: row.id,
      vehicleId: row.vehicleId,
      vehicleMake: row.vehicleMake,
      vehicleModel: row.vehicleModel,
      type: row.type,
      title: row.title,
      triggerMode: row.triggerMode,
      dueDate: row.dueDate ? String(row.dueDate).slice(0, 10) : null,
      dueKm: row.dueKm,
      status: row.status,
      urgency: row.urgency,
      note: row.note,
      currentKm: row.currentKm,
    })),
  });
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json();
    const parsed = reminderInputSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.message);
    }

    const row = await createReminder(user.id, parsed.data);
    return NextResponse.json(
      {
        data: {
          id: row.id,
          vehicleId: row.vehicleId,
          type: row.type,
          title: row.title,
          triggerMode: row.triggerMode,
          dueDate: row.dueDate ? String(row.dueDate).slice(0, 10) : null,
          dueKm: row.dueKm,
          status: row.status,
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
