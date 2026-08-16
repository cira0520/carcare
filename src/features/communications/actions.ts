"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { requireWorkshopPermission } from "@/features/workshop/access";
import {
  COMM_CHANNELS,
  COMM_TRIGGER_KEYS,
  type CommChannel,
} from "@/lib/db/schema/communications";
import { sendViaHub, sendBatchViaHub, dispatchMessage } from "./hub";
import {
  createTemplate,
  updateTemplate,
  archiveTemplate,
  seedSystemTemplates,
} from "./service/templates";
import { updateCommSettings, getOrCreateCommSettings } from "./service/settings";
import { getMessage } from "./service/messages";
import {
  generateCommMessage,
  translateCommMessage,
  rewriteCommMessage,
  COMM_AI_TONES,
  COMM_TRANSLATE_LANGS,
  type CommAiTone,
  type CommTranslateLang,
} from "./ai";
import { isCommChannel } from "./templates/render";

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

export type CommActionState = { ok: boolean; error?: string; text?: string };

export async function sendMessageAction(
  _prev: CommActionState,
  formData: FormData,
): Promise<CommActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(
      user.id,
      workshopId,
      "communications.write",
    );

    const customerIds = String(formData.get("customerIds") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const single = String(formData.get("customerId") || "");
    const ids = customerIds.length > 0 ? customerIds : single ? [single] : [];
    if (ids.length === 0) return { ok: false, error: "validation" };

    const body = String(formData.get("body") || "").trim();
    if (!body) return { ok: false, error: "validation" };

    const channelRaw = String(formData.get("channel") || "auto");
    const channel =
      channelRaw === "auto"
        ? "auto"
        : isCommChannel(channelRaw)
          ? channelRaw
          : "auto";

    const scheduledRaw = String(formData.get("scheduledAt") || "");
    const scheduledAt = scheduledRaw ? new Date(scheduledRaw) : null;
    const isMarketing = formData.get("isMarketing") === "on";
    const subject = String(formData.get("subject") || "") || null;
    const vehicleId = String(formData.get("vehicleId") || "") || null;

    if (ids.length === 1) {
      await sendViaHub({
        workshopId,
        customerId: ids[0]!,
        actorUserId: user.id,
        vehicleId,
        subject,
        body,
        channel,
        scheduledAt,
        isMarketing,
        triggerKey: "manual",
      });
    } else {
      await sendBatchViaHub(
        ids.map((customerId) => ({
          workshopId,
          customerId,
          actorUserId: user.id,
          vehicleId,
          subject,
          body,
          channel,
          scheduledAt,
          isMarketing,
          triggerKey: "manual",
        })),
      );
    }

    redirect(`/${locale}/workshop/communications`);
  } catch (error) {
    rethrowRedirect(error);
    const msg = error instanceof Error ? error.message : "server";
    if (
      [
        "MARKETING_CONSENT_REQUIRED",
        "TRANSACTIONAL_CONSENT_REQUIRED",
        "CUSTOMER_NOT_FOUND",
      ].includes(msg)
    ) {
      return { ok: false, error: msg.toLowerCase() };
    }
    return { ok: false, error: "server" };
  }
}

export async function saveTemplateAction(
  _prev: CommActionState,
  formData: FormData,
): Promise<CommActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  const templateId = String(formData.get("templateId") || "");
  try {
    await requireWorkshopPermission(
      user.id,
      workshopId,
      "communications.write",
    );
    const input = {
      name: String(formData.get("name") || ""),
      body: String(formData.get("body") || ""),
      subject: String(formData.get("subject") || "") || null,
      triggerKey: String(formData.get("triggerKey") || "") || null,
      channel: String(formData.get("channel") || "") || null,
      locale: String(formData.get("templateLocale") || "sr"),
    };
    if (!input.name.trim() || !input.body.trim()) {
      return { ok: false, error: "validation" };
    }
    if (templateId) {
      await updateTemplate(workshopId, templateId, input);
    } else {
      await createTemplate(workshopId, input);
    }
    redirect(`/${locale}/workshop/communications/templates`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function archiveTemplateAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || "en");
  if (!user) redirect(`/${locale}/login`);
  const workshopId = String(formData.get("workshopId") || "");
  const templateId = String(formData.get("templateId") || "");
  await requireWorkshopPermission(user.id, workshopId, "communications.write");
  await archiveTemplate(workshopId, templateId);
  redirect(`/${locale}/workshop/communications/templates`);
}

export async function seedTemplatesAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || "en");
  if (!user) redirect(`/${locale}/login`);
  const workshopId = String(formData.get("workshopId") || "");
  await requireWorkshopPermission(user.id, workshopId, "communications.write");
  await seedSystemTemplates(workshopId);
  redirect(`/${locale}/workshop/communications/templates`);
}

export async function saveCommSettingsAction(
  _prev: CommActionState,
  formData: FormData,
): Promise<CommActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(
      user.id,
      workshopId,
      "communications.settings",
    );
    await getOrCreateCommSettings(workshopId);

    const priority = String(formData.get("channelPriority") || "")
      .split(",")
      .map((s) => s.trim())
      .filter((c): c is CommChannel =>
        (COMM_CHANNELS as readonly string[]).includes(c),
      );

    const triggers = COMM_TRIGGER_KEYS.filter(
      (k) => formData.get(`trigger_${k}`) === "on",
    );

    const defaultChannel = String(formData.get("defaultChannel") || "whatsapp");
    await updateCommSettings(workshopId, {
      defaultChannel: isCommChannel(defaultChannel)
        ? defaultChannel
        : "whatsapp",
      channelPriority: priority.length ? priority : undefined,
      quietHoursStart: String(formData.get("quietHoursStart") || "") || null,
      quietHoursEnd: String(formData.get("quietHoursEnd") || "") || null,
      timezone: String(formData.get("timezone") || "Europe/Belgrade"),
      signature: String(formData.get("signature") || "") || null,
      displayName: String(formData.get("displayName") || "") || null,
      autoRepliesEnabled: formData.get("autoRepliesEnabled") === "on",
      enabledTriggers: triggers,
    });
    redirect(`/${locale}/workshop/communications/settings`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function retryMessageAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || "en");
  if (!user) redirect(`/${locale}/login`);
  const workshopId = String(formData.get("workshopId") || "");
  const messageId = String(formData.get("messageId") || "");
  await requireWorkshopPermission(user.id, workshopId, "communications.write");

  // Bind the message to the authorized workshop before dispatch (IDOR guard).
  const message = await getMessage(workshopId, messageId);
  if (!message || message.workshopId !== workshopId) {
    throw new Error("MESSAGE_NOT_FOUND");
  }

  await dispatchMessage(workshopId, message.id);
  redirect(`/${locale}/workshop/communications/history`);
}

export async function generateMessageAiAction(
  _prev: CommActionState,
  formData: FormData,
): Promise<CommActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "communications.write");
  } catch {
    return { ok: false, error: "forbidden" };
  }

  const mode = String(formData.get("mode") || "generate");
  const prompt = String(formData.get("prompt") || "");
  const text = String(formData.get("text") || "");
  const toneRaw = String(formData.get("tone") || "professional");
  const tone = (COMM_AI_TONES as readonly string[]).includes(toneRaw)
    ? (toneRaw as CommAiTone)
    : "professional";
  const targetLang = String(formData.get("targetLang") || "en");
  const locale = String(formData.get("locale") || "sr");

  let result;
  if (mode === "translate") {
    const lang = (COMM_TRANSLATE_LANGS as readonly string[]).includes(targetLang)
      ? (targetLang as CommTranslateLang)
      : "en";
    result = await translateCommMessage({ text, targetLang: lang });
  } else if (mode === "rewrite") {
    result = await rewriteCommMessage({ text, tone, locale });
  } else {
    result = await generateCommMessage({ prompt: prompt || text, tone, locale });
  }

  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, text: result.text };
}

/**
 * Seed workshop communications settings/templates.
 * Requires an authenticated session with communications.read on the workshop.
 * The workshopId must match the caller's authorized workshop — never trust
 * an unauthenticated client-supplied id.
 */
export async function ensureCommBootstrap(workshopId: string): Promise<void> {
  const user = await getSessionUser();
  if (!user) throw new Error("unauthorized");
  if (!workshopId.trim()) throw new Error("WORKSHOP_FORBIDDEN");
  await requireWorkshopPermission(
    user.id,
    workshopId,
    "communications.read",
  );
  await getOrCreateCommSettings(workshopId);
  await seedSystemTemplates(workshopId);
}
