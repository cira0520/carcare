import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import {
  deleteVehicle,
  getVehicleForUser,
  toVehicleDto,
  updateVehicle,
} from "@/features/vehicles/service";
import { saveVehiclePhoto } from "@/features/vehicles/photo";
import { vehicleInputSchema } from "@/features/vehicles/validators";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const { id } = await context.params;
  const vehicle = await getVehicleForUser(user.id, id);
  if (!vehicle) return jsonError("Vehicle not found", 404);

  return NextResponse.json({ data: toVehicleDto(vehicle) });
}

export async function PATCH(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const { id } = await context.params;

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let raw: Record<string, unknown> = {};
    let photo: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      raw = {
        make: form.get("make"),
        model: form.get("model"),
        year: form.get("year"),
        manufacturer: form.get("manufacturer") || "",
        engine: form.get("engine") || "",
        cylinders: form.get("cylinders") || null,
        bodyType: form.get("bodyType") || "",
        fuel: form.get("fuel"),
        transmission: form.get("transmission"),
        driveType: form.get("driveType") || "",
        powerHp: form.get("powerHp") || null,
        vin: form.get("vin") || "",
        currentKm: form.get("currentKm"),
      };
      const file = form.get("photo");
      if (file instanceof File && file.size > 0) photo = file;
    } else {
      raw = await request.json();
    }

    const parsed = vehicleInputSchema.safeParse({
      ...raw,
      powerHp:
        raw.powerHp === "" || raw.powerHp === null || raw.powerHp === undefined
          ? null
          : raw.powerHp,
    });

    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.message);
    }

    let photoUrl: string | undefined;
    if (photo) {
      try {
        photoUrl = await saveVehiclePhoto(photo);
      } catch (e) {
        const code = e instanceof Error ? e.message : "UPLOAD_FAILED";
        return jsonError("Photo upload failed", 400, code);
      }
    }

    const vehicle = await updateVehicle(
      user.id,
      id,
      parsed.data,
      photoUrl,
    );
    if (!vehicle) return jsonError("Vehicle not found", 404);

    return NextResponse.json({ data: toVehicleDto(vehicle) });
  } catch {
    return jsonError("Server error", 500);
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const { id } = await context.params;
  const ok = await deleteVehicle(user.id, id);
  if (!ok) return jsonError("Vehicle not found", 404);

  return NextResponse.json({ ok: true });
}
