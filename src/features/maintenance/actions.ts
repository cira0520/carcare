"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  completeReminder,
  createReminder,
  deleteReminder,
  processReminderEmails,
  reopenReminder,
  updateReminder,
} from "./service";
import { reminderInputSchema } from "./validators";

export type ReminderActionState = {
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

function parseReminderForm(formData: FormData) {
  const flag = (name: string) => {
    const raw = formData.get(name);
    return raw === "on" || raw === "true" || raw === "1";
  };

  return reminderInputSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    type: formData.get("type"),
    title: formData.get("title") || "",
    triggerMode: formData.get("triggerMode"),
    dueDate: formData.get("dueDate") || "",
    dueKm:
      formData.get("dueKm") === "" || formData.get("dueKm") == null
        ? null
        : formData.get("dueKm"),
    notifyDaysBefore: formData.get("notifyDaysBefore") || 14,
    notifyKmBefore: formData.get("notifyKmBefore") || 500,
    notifyEmail: flag("notifyEmail"),
    notifyWhatsapp: flag("notifyWhatsapp"),
    notifyViber: flag("notifyViber"),
    note: formData.get("note") || "",
  });
}

export async function createReminderAction(
  _prev: ReminderActionState,
  formData: FormData,
): Promise<ReminderActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const parsed = parseReminderForm(formData);
  if (!parsed.success) {
    const channelIssue = parsed.error.issues.some(
      (i) => i.message === "channel_required",
    );
    return {
      ok: false,
      error: channelIssue ? "channel_required" : "validation",
    };
  }

  try {
    await createReminder(user.id, parsed.data);
    const returnTo = String(formData.get("returnTo") || "");
    if (returnTo === "vehicle") {
      redirect(`/${locale}/app/vehicles/${parsed.data.vehicleId}`);
    }
    redirect(`/${locale}/app/reminders`);
  } catch (error) {
    rethrowRedirect(error);
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function updateReminderAction(
  _prev: ReminderActionState,
  formData: FormData,
): Promise<ReminderActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const reminderId = String(formData.get("reminderId") || "");
  if (!reminderId) return { ok: false, error: "validation" };

  const parsed = parseReminderForm(formData);
  if (!parsed.success) {
    const channelIssue = parsed.error.issues.some(
      (i) => i.message === "channel_required",
    );
    return {
      ok: false,
      error: channelIssue ? "channel_required" : "validation",
    };
  }

  try {
    const updated = await updateReminder(user.id, reminderId, parsed.data);
    if (!updated) return { ok: false, error: "not_found" };
    redirect(`/${locale}/app/reminders`);
  } catch (error) {
    rethrowRedirect(error);
    if (error instanceof Error && error.message === "VEHICLE_NOT_FOUND") {
      return { ok: false, error: "vehicle_not_found" };
    }
    return { ok: false, error: "server" };
  }
}

export async function completeReminderAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const reminderId = String(formData.get("reminderId") || "");
  if (reminderId) await completeReminder(user.id, reminderId);

  redirectAfterMutation(formData, locale);
}

export async function reopenReminderAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const reminderId = String(formData.get("reminderId") || "");
  if (reminderId) await reopenReminder(user.id, reminderId);

  redirectAfterMutation(formData, locale);
}

export async function deleteReminderAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const reminderId = String(formData.get("reminderId") || "");
  if (reminderId) await deleteReminder(user.id, reminderId);

  redirectAfterMutation(formData, locale);
}

function redirectAfterMutation(formData: FormData, locale: string) {
  const returnTo = String(formData.get("returnTo") || "reminders");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (returnTo === "vehicle" && vehicleId) {
    redirect(`/${locale}/app/vehicles/${vehicleId}`);
  }
  redirect(`/${locale}/app/reminders`);
}

export async function runReminderEmailsAction(): Promise<{
  ok: boolean;
  sent?: number;
  skipped?: number;
  failed?: number;
  error?: string;
}> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  try {
    const result = await processReminderEmails({ userId: user.id });
    return {
      ok: true,
      sent: result.sent,
      skipped: result.skipped,
      failed: result.failed,
    };
  } catch {
    return { ok: false, error: "server" };
  }
}
