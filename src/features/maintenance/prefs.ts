import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import type { ReminderChannelDefaults } from "./ReminderForm";

export async function getUserReminderChannelDefaults(
  userId: string,
): Promise<ReminderChannelDefaults> {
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
}
