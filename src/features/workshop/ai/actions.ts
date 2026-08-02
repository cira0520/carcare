"use server";

import { getSessionUser } from "@/lib/auth/session";
import { requireWorkshopPermission } from "../access";
import { askWorkshopAi, type AskWorkshopAiResult } from "./service";

export type WorkshopAiActionState =
  | AskWorkshopAiResult
  | { ok: false; error?: string };

export async function askWorkshopAiAction(
  _prev: WorkshopAiActionState,
  formData: FormData,
): Promise<WorkshopAiActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const workshopId = String(formData.get("workshopId") || "");
  const vehicleId = String(formData.get("vehicleId") || "");
  const question = String(formData.get("question") || "");
  const locale = String(formData.get("locale") || user.locale || "en");

  try {
    await requireWorkshopPermission(user.id, workshopId, "ai.use");
  } catch {
    return { ok: false, error: "forbidden" };
  }

  if (!vehicleId) return { ok: false, error: "validation" };
  return askWorkshopAi({ workshopId, vehicleId, question, locale });
}
