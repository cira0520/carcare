"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  approveVehicleLink,
  rejectVehicleLink,
  revokeVehicleLink,
} from "@/features/workshop/service/vehicle-links";

/** Owner-side responses to a workshop asking to attach service history. */
export async function respondToVehicleLinkAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const requestId = String(formData.get("requestId") || "");
  const decision = String(formData.get("decision") || "");
  if (!requestId) redirect(`/${locale}/app/vehicles`);

  const result =
    decision === "approve"
      ? await approveVehicleLink(user.id, requestId)
      : decision === "revoke"
        ? await revokeVehicleLink(user.id, requestId)
        : await rejectVehicleLink(user.id, requestId);

  if (result.ok && result.vehicleId) {
    revalidatePath(`/${locale}/app/vehicles/${result.vehicleId}`);
    redirect(`/${locale}/app/vehicles/${result.vehicleId}`);
  }

  redirect(`/${locale}/app/vehicles`);
}
