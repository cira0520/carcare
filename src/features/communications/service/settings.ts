import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  DEFAULT_CHANNEL_PRIORITY,
  workshopCommSettings,
  type CommChannel,
  type WorkshopCommSettings,
} from "@/lib/db/schema/communications";
import { parseChannelList } from "../templates/render";

export async function getOrCreateCommSettings(
  workshopId: string,
): Promise<WorkshopCommSettings> {
  const db = await getDb();
  const existing = await db
    .select()
    .from(workshopCommSettings)
    .where(eq(workshopCommSettings.workshopId, workshopId))
    .limit(1);
  if (existing[0]) return existing[0];

  const rows = await db
    .insert(workshopCommSettings)
    .values({
      workshopId,
      defaultChannel: "whatsapp",
      channelPriorityJson: JSON.stringify(DEFAULT_CHANNEL_PRIORITY),
      enabledTriggersJson: JSON.stringify([
        "vehicle_received",
        "diagnostics_done",
        "approval_needed",
        "quote_sent",
        "repair_completed",
        "ready_for_pickup",
        "appointment_scheduled",
        "appointment_changed",
        "appointment_canceled",
      ]),
    })
    .returning();
  return rows[0]!;
}

export type CommSettingsPatch = {
  defaultChannel?: CommChannel;
  channelPriority?: CommChannel[];
  quietHoursStart?: string | null;
  quietHoursEnd?: string | null;
  timezone?: string;
  signature?: string | null;
  logoUrl?: string | null;
  displayName?: string | null;
  autoRepliesEnabled?: boolean;
  autoRepliesJson?: string | null;
  enabledTriggers?: string[];
};

export async function updateCommSettings(
  workshopId: string,
  patch: CommSettingsPatch,
): Promise<WorkshopCommSettings> {
  await getOrCreateCommSettings(workshopId);
  const db = await getDb();
  const rows = await db
    .update(workshopCommSettings)
    .set({
      ...(patch.defaultChannel
        ? { defaultChannel: patch.defaultChannel }
        : {}),
      ...(patch.channelPriority
        ? { channelPriorityJson: JSON.stringify(patch.channelPriority) }
        : {}),
      ...(patch.quietHoursStart !== undefined
        ? { quietHoursStart: patch.quietHoursStart }
        : {}),
      ...(patch.quietHoursEnd !== undefined
        ? { quietHoursEnd: patch.quietHoursEnd }
        : {}),
      ...(patch.timezone ? { timezone: patch.timezone } : {}),
      ...(patch.signature !== undefined ? { signature: patch.signature } : {}),
      ...(patch.logoUrl !== undefined ? { logoUrl: patch.logoUrl } : {}),
      ...(patch.displayName !== undefined
        ? { displayName: patch.displayName }
        : {}),
      ...(patch.autoRepliesEnabled !== undefined
        ? { autoRepliesEnabled: patch.autoRepliesEnabled }
        : {}),
      ...(patch.autoRepliesJson !== undefined
        ? { autoRepliesJson: patch.autoRepliesJson }
        : {}),
      ...(patch.enabledTriggers
        ? { enabledTriggersJson: JSON.stringify(patch.enabledTriggers) }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(workshopCommSettings.workshopId, workshopId))
    .returning();
  return rows[0]!;
}

export function getChannelPriority(
  settings: WorkshopCommSettings,
): CommChannel[] {
  const list = parseChannelList(settings.channelPriorityJson);
  return list.length > 0 ? list : [...DEFAULT_CHANNEL_PRIORITY];
}

export function isTriggerEnabled(
  settings: WorkshopCommSettings,
  triggerKey: string,
): boolean {
  if (!settings.enabledTriggersJson) return true;
  try {
    const list = JSON.parse(settings.enabledTriggersJson) as unknown;
    if (!Array.isArray(list)) return true;
    return list.includes(triggerKey);
  } catch {
    return true;
  }
}

/** Simple quiet-hours check using HH:MM strings in workshop timezone approximation (local server clock). */
export function isWithinQuietHours(settings: WorkshopCommSettings): boolean {
  const start = settings.quietHoursStart;
  const end = settings.quietHoursEnd;
  if (!start || !end) return false;
  const now = new Date();
  const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (start <= end) {
    return hhmm >= start && hhmm < end;
  }
  // Overnight window e.g. 22:00–07:00
  return hhmm >= start || hhmm < end;
}
