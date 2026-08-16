"use server";

import { revalidatePath } from "next/cache";
import { getSessionUser } from "@/lib/auth/session";
import {
  initiatePassportTransfer,
  cancelPassportTransfer,
  acceptPassportTransfer,
  resolveVehicleConflict,
  refreshVehicleTruthCache,
} from "@/features/truth-engine";
import { getVehicleForUser } from "@/features/vehicles/service";

export async function refreshTruthAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const vehicleId = String(formData.get("vehicleId") || "");
  const locale = String(formData.get("locale") || "en");
  if (!vehicleId) return;
  // Never refresh another user's vehicle cache from a client-supplied id.
  const owned = await getVehicleForUser(user.id, vehicleId);
  if (!owned) return;
  await refreshVehicleTruthCache(vehicleId, locale);
  revalidatePath(`/${locale}/app/vehicles/${vehicleId}`);
  revalidatePath(`/${locale}/app/vehicles/${vehicleId}/truth`);
}

export async function resolveConflictAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const conflictId = String(formData.get("conflictId") || "");
  const resolution = String(formData.get("resolution") || "reviewed") as
    | "reviewed"
    | "resolved"
    | "ignored";
  const note = String(formData.get("note") || "");
  const locale = String(formData.get("locale") || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (!conflictId) return;
  await resolveVehicleConflict({
    userId: user.id,
    conflictId,
    resolution,
    note: note || undefined,
  });
  if (vehicleId) {
    revalidatePath(`/${locale}/app/vehicles/${vehicleId}/truth`);
  }
}

export async function initiateTransferAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const vehicleId = String(formData.get("vehicleId") || "");
  const locale = String(formData.get("locale") || "en");
  if (!vehicleId) return;
  await initiatePassportTransfer({
    userId: user.id,
    vehicleId,
  });
  revalidatePath(`/${locale}/app/vehicles/${vehicleId}/truth/transfer`);
}

export async function cancelTransferAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const transferId = String(formData.get("transferId") || "");
  const locale = String(formData.get("locale") || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (!transferId) return;
  await cancelPassportTransfer(user.id, transferId);
  if (vehicleId) {
    revalidatePath(`/${locale}/app/vehicles/${vehicleId}/truth/transfer`);
  }
}

export async function acceptTransferAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  if (!user) return;
  const token = String(formData.get("token") || "");
  const locale = String(formData.get("locale") || "en");
  if (!token) return;
  await acceptPassportTransfer({
    token,
    toUserId: user.id,
  });
  revalidatePath(`/${locale}/app/vehicles`);
}
