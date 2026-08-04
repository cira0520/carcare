"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  createFuelLog,
  deleteFuelLog,
  updateFuelLog,
} from "./service";
import { fuelLogInputSchema } from "./validators";

export type FuelActionState = {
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

function parseForm(formData: FormData) {
  return fuelLogInputSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    filledAt: formData.get("filledAt"),
    odometerKm: formData.get("odometerKm"),
    liters: formData.get("liters"),
    totalCost: formData.get("totalCost"),
    currency: formData.get("currency") || "EUR",
    fuelType: formData.get("fuelType") || "diesel",
    isFullTank: formData.get("isFullTank") === "on",
    missedFillUp: formData.get("missedFillUp") === "on",
    station: formData.get("station") || "",
    note: formData.get("note") || "",
  });
}

export async function createFuelLogAction(
  _prev: FuelActionState,
  formData: FormData,
): Promise<FuelActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const parsed = parseForm(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    await createFuelLog(user.id, parsed.data);
    revalidatePath(`/${locale}/app/fuel`);
    revalidatePath(`/${locale}/app/vehicles/${parsed.data.vehicleId}`);
    redirect(`/${locale}/app/fuel`);
  } catch (error) {
    rethrowRedirect(error);
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function updateFuelLogAction(
  _prev: FuelActionState,
  formData: FormData,
): Promise<FuelActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const fuelLogId = String(formData.get("fuelLogId") || "");
  if (!fuelLogId) return { ok: false, error: "validation" };

  const parsed = parseForm(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    const updated = await updateFuelLog(user.id, fuelLogId, parsed.data);
    if (!updated) return { ok: false, error: "not_found" };
    revalidatePath(`/${locale}/app/fuel`);
    redirect(`/${locale}/app/fuel`);
  } catch (error) {
    rethrowRedirect(error);
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function deleteFuelLogAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const fuelLogId = String(formData.get("fuelLogId") || "");
  if (fuelLogId) {
    await deleteFuelLog(user.id, fuelLogId);
  }

  revalidatePath(`/${locale}/app/fuel`);
  redirect(`/${locale}/app/fuel`);
}
