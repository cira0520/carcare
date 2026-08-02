"use server";

import { getSessionUser } from "@/lib/auth/session";
import { askAdvisor, type AskAdvisorResult } from "./service";

export type AdvisorActionState =
  | AskAdvisorResult
  | { ok: false; error?: string };

export async function askAdvisorAction(
  _prev: AdvisorActionState,
  formData: FormData,
): Promise<AdvisorActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const vehicleId = String(formData.get("vehicleId") || "");
  const question = String(formData.get("question") || "");
  const locale = String(formData.get("locale") || user.locale || "en");

  if (!vehicleId) {
    return { ok: false, error: "validation" };
  }

  return askAdvisor(user.id, vehicleId, question, locale);
}
