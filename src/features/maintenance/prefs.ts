import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import type { ReminderChannelDefaults } from "./ReminderForm";

const DEFAULTS: ReminderChannelDefaults = {
  notifyEmail: true,
  notifyWhatsapp: false,
  notifyViber: false,
};

export async function getUserReminderChannelDefaults(
  userId: string,
): Promise<ReminderChannelDefaults> {
  try {
    const db = await getDb();
    const rows = await db
      .select({
        notifyEmail: users.notifyEmail,
        notifyWhatsapp: users.notifyWhatsapp,
        notifyViber: users.notifyViber,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    const row = rows[0];
    return {
      notifyEmail: row?.notifyEmail ?? true,
      notifyWhatsapp: row?.notifyWhatsapp ?? false,
      notifyViber: row?.notifyViber ?? false,
    };
  } catch (error) {
    console.error(
      "reminder channel prefs unavailable (migration 0016?); using defaults",
      error,
    );
    return { ...DEFAULTS };
  }
}
