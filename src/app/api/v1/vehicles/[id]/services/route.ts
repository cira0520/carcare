import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import {
  createServiceRecord,
  listServicesForVehicle,
} from "@/features/service-book/service";
import { serviceInputSchema } from "@/features/service-book/validators";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await context.params;
  const services = await listServicesForVehicle(user.id, id);
  return NextResponse.json({ data: services });
}

export async function POST(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await context.params;

  try {
    const body = await request.json();
    const parsed = serviceInputSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.message);
    }
    const record = await createServiceRecord(user.id, id, parsed.data, []);
    return NextResponse.json({ data: record }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "server";
    if (message === "VEHICLE_NOT_FOUND") return jsonError("Vehicle not found", 404);
    return jsonError("Server error", 500);
  }
}
