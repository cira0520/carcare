import { NextResponse } from "next/server";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import {
  createVehicle,
  listVehiclesForUser,
  toVehicleDto,
} from "@/features/vehicles/service";
import { saveVehiclePhoto } from "@/features/vehicles/photo";
import { vehicleInputSchema } from "@/features/vehicles/validators";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const vehicles = await listVehiclesForUser(user.id);
  return NextResponse.json({
    data: vehicles.map(toVehicleDto),
  });
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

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

    let photoUrl: string | null = null;
    if (photo) {
      try {
        photoUrl = await saveVehiclePhoto(photo);
      } catch (e) {
        const code = e instanceof Error ? e.message : "UPLOAD_FAILED";
        return jsonError("Photo upload failed", 400, code);
      }
    }

    const vehicle = await createVehicle(user.id, parsed.data, photoUrl);
    return NextResponse.json({ data: toVehicleDto(vehicle) }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "PLAN_LIMIT_VEHICLES") {
      return jsonError("Vehicle plan limit reached", 403, "PLAN_LIMIT_VEHICLES");
    }
    return jsonError("Server error", 500);
  }
}
