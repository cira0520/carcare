import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import {
  enablePassport,
  getOwnerPassportState,
  regeneratePassportToken,
} from "@/features/passport/service";

type RouteContext = { params: Promise<{ id: string }> };

async function passportPayload(
  userId: string,
  vehicleId: string,
  locale: string,
) {
  const state = await getOwnerPassportState(userId, vehicleId, locale);
  if (!state) return null;
  return {
    enabled: state.enabled,
    token: state.token,
    publicUrl: state.publicUrl,
    qrDataUrl: state.qrDataUrl,
    vehicle: {
      id: state.vehicle.id,
      make: state.vehicle.make,
      model: state.vehicle.model,
      year: state.vehicle.year,
    },
  };
}

export async function GET(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await context.params;
  const data = await passportPayload(user.id, id, user.locale || "en");
  if (!data) return jsonError("Vehicle not found", 404);
  return NextResponse.json({ data });
}

export async function POST(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await context.params;
  const locale = user.locale || "en";

  try {
    const body = (await request.json().catch(() => ({}))) as {
      action?: string;
    };
    const action = body.action || "enable";

    if (action === "regenerate") {
      const vehicle = await regeneratePassportToken(user.id, id);
      if (!vehicle) return jsonError("Vehicle not found", 404);
    } else {
      const vehicle = await enablePassport(user.id, id);
      if (!vehicle) return jsonError("Vehicle not found", 404);
    }

    const data = await passportPayload(user.id, id, locale);
    if (!data) return jsonError("Vehicle not found", 404);
    return NextResponse.json({ data });
  } catch {
    return jsonError("Server error", 500);
  }
}
