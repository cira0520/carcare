"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  createVehicle,
  deleteVehicle,
  updateVehicle,
} from "@/features/vehicles/service";
import { saveVehiclePhoto } from "@/features/vehicles/photo";
import { vehicleInputSchema } from "@/features/vehicles/validators";

export type VehicleActionState = {
  ok: boolean;
  error?: string;
};

function parseForm(formData: FormData) {
  return vehicleInputSchema.safeParse({
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    manufacturer: formData.get("manufacturer") || "",
    engine: formData.get("engine") || "",
    cylinders: formData.get("cylinders") || null,
    bodyType: formData.get("bodyType") || "",
    fuel: formData.get("fuel"),
    transmission: formData.get("transmission"),
    driveType: formData.get("driveType") || "",
    powerHp: formData.get("powerHp") || null,
    vin: formData.get("vin") || "",
    currentKm: formData.get("currentKm"),
  });
}

async function maybePhoto(formData: FormData) {
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    return saveVehiclePhoto(file);
  }
  return undefined;
}

export async function createVehicleAction(
  _prev: VehicleActionState,
  formData: FormData,
): Promise<VehicleActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const parsed = parseForm(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    const photoUrl = await maybePhoto(formData);
    const vehicle = await createVehicle(
      user.id,
      parsed.data,
      photoUrl ?? null,
    );
    redirect(`/${locale}/app/vehicles/${vehicle.id}`);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    const message = error instanceof Error ? error.message : "server";
    if (message === "INVALID_IMAGE_TYPE" || message === "IMAGE_TOO_LARGE") {
      return { ok: false, error: message.toLowerCase() };
    }
    if (message === "PLAN_LIMIT_VEHICLES") {
      return { ok: false, error: "plan_limit_vehicles" };
    }
    return { ok: false, error: "server" };
  }
}

export async function updateVehicleAction(
  _prev: VehicleActionState,
  formData: FormData,
): Promise<VehicleActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (!vehicleId) return { ok: false, error: "validation" };

  const parsed = parseForm(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    const photoUrl = await maybePhoto(formData);
    const vehicle = await updateVehicle(
      user.id,
      vehicleId,
      parsed.data,
      photoUrl,
    );
    if (!vehicle) return { ok: false, error: "not_found" };
    redirect(`/${locale}/app/vehicles/${vehicle.id}`);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    const message = error instanceof Error ? error.message : "server";
    if (message === "INVALID_IMAGE_TYPE" || message === "IMAGE_TOO_LARGE") {
      return { ok: false, error: message.toLowerCase() };
    }
    return { ok: false, error: "server" };
  }
}

export async function deleteVehicleAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const vehicleId = String(formData.get("vehicleId") || "");
  if (vehicleId) {
    await deleteVehicle(user.id, vehicleId);
  }
  redirect(`/${locale}/app/vehicles`);
}
