"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  disablePassport,
  enablePassport,
  regeneratePassportToken,
} from "./service";

export async function enablePassportAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const vehicleId = String(formData.get("vehicleId") || "");
  if (vehicleId) await enablePassport(user.id, vehicleId);
  redirect(`/${locale}/app/vehicles/${vehicleId}/passport`);
}

export async function disablePassportAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const vehicleId = String(formData.get("vehicleId") || "");
  if (vehicleId) await disablePassport(user.id, vehicleId);
  redirect(`/${locale}/app/vehicles/${vehicleId}/passport`);
}

export async function regeneratePassportAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const vehicleId = String(formData.get("vehicleId") || "");
  if (vehicleId) await regeneratePassportToken(user.id, vehicleId);
  redirect(`/${locale}/app/vehicles/${vehicleId}/passport`);
}
