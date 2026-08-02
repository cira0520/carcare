"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth/session";
import {
  createFault,
  deleteFault,
  resolveFault,
} from "./service";
import { faultInputSchema } from "./validators";

export type FaultActionState = { ok: boolean; error?: string };

export async function createFaultAction(
  _prev: FaultActionState,
  formData: FormData,
): Promise<FaultActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const parsed = faultInputSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    kind: formData.get("kind") || "fault",
    code: formData.get("code") || "",
    title: formData.get("title") || formData.get("code") || "Fault",
    description: formData.get("description") || "",
    severity: formData.get("severity") || "",
    detectedAt: formData.get("detectedAt") || "",
    note: formData.get("note") || "",
    status: "active",
  });

  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    await createFault(user.id, parsed.data);
    revalidatePath(`/${locale}/app/assistant`);
    revalidatePath(`/${locale}/app/vehicles/${parsed.data.vehicleId}`);
    return { ok: true };
  } catch (error) {
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function resolveFaultAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;

  const faultId = String(formData.get("faultId") || "");
  const vehicleId = String(formData.get("vehicleId") || "");
  const locale = String(formData.get("locale") || user.locale || "en");
  if (!faultId) return;

  try {
    await resolveFault(user.id, faultId);
  } catch {
    /* ignore */
  }
  revalidatePath(`/${locale}/app/assistant`);
  if (vehicleId) revalidatePath(`/${locale}/app/vehicles/${vehicleId}`);
}

export async function deleteFaultAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;

  const faultId = String(formData.get("faultId") || "");
  const vehicleId = String(formData.get("vehicleId") || "");
  const locale = String(formData.get("locale") || user.locale || "en");
  if (!faultId) return;

  try {
    await deleteFault(user.id, faultId);
  } catch {
    /* ignore */
  }
  revalidatePath(`/${locale}/app/assistant`);
  if (vehicleId) revalidatePath(`/${locale}/app/vehicles/${vehicleId}`);
}
