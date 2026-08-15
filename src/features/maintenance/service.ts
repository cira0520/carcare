import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  maintenanceReminders,
  users,
  vehicles,
  type MaintenanceReminder,
  type ReminderNotifyChannel,
} from "@/lib/db/schema";
import {
  getVehicleForUser,
  listVehiclesForUser,
} from "@/features/vehicles/service";
import { getChannelProvider } from "@/features/communications/channels/registry";
import type { ReminderInput } from "./validators";
import {
  computeReminderUrgency,
  daysUntilDue,
  enabledReminderChannels,
  orderNotifyChannels,
  shouldSendReminderNotification,
  type ReminderUrgency,
} from "./status";
import { sendNotificationToUser } from "@/features/push/send";
import type { PushNotificationType } from "@/lib/db/schema/push-notifications";

export type ReminderWithVehicle = MaintenanceReminder & {
  vehicleMake: string;
  vehicleModel: string;
  currentKm: number;
  urgency: ReminderUrgency;
};

export type ReminderNotifyCandidate = {
  reminder: MaintenanceReminder;
  vehicleMake: string;
  vehicleModel: string;
  currentKm: number;
  userId: string;
  userEmail: string;
  userPhone: string | null;
  userLocale: string;
  userName: string | null;
  preferredChannel: string;
};

function normalizeOptional(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function channelFlags(input: ReminderInput) {
  return {
    notifyEmail: input.notifyEmail,
    notifyWhatsapp: input.notifyWhatsapp,
    notifyViber: input.notifyViber,
    notifyPush: input.notifyPush ?? true,
    emailEnabled: input.notifyEmail,
  };
}

const reminderLegacyColumns = {
  id: maintenanceReminders.id,
  vehicleId: maintenanceReminders.vehicleId,
  type: maintenanceReminders.type,
  title: maintenanceReminders.title,
  triggerMode: maintenanceReminders.triggerMode,
  dueDate: maintenanceReminders.dueDate,
  dueKm: maintenanceReminders.dueKm,
  notifyDaysBefore: maintenanceReminders.notifyDaysBefore,
  notifyKmBefore: maintenanceReminders.notifyKmBefore,
  emailEnabled: maintenanceReminders.emailEnabled,
  lastEmailSentAt: maintenanceReminders.lastEmailSentAt,
  status: maintenanceReminders.status,
  completedAt: maintenanceReminders.completedAt,
  note: maintenanceReminders.note,
  createdAt: maintenanceReminders.createdAt,
  updatedAt: maintenanceReminders.updatedAt,
} as const;

type ReminderLegacyRow = {
  id: string;
  vehicleId: string;
  type: string;
  title: string | null;
  triggerMode: string;
  dueDate: string | null;
  dueKm: number | null;
  notifyDaysBefore: number;
  notifyKmBefore: number;
  emailEnabled: boolean;
  lastEmailSentAt: Date | null;
  status: string;
  completedAt: Date | null;
  note: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function withChannelDefaults(row: ReminderLegacyRow): MaintenanceReminder {
  return {
    ...row,
    notifyEmail: row.emailEnabled,
    notifyWhatsapp: false,
    notifyViber: false,
    notifyPush: true,
    lastNotifiedAt: null,
  };
}

async function selectRemindersForVehicles(
  vehicleIds: string[],
): Promise<MaintenanceReminder[]> {
  const db = await getDb();
  try {
    return await db
      .select()
      .from(maintenanceReminders)
      .where(inArray(maintenanceReminders.vehicleId, vehicleIds))
      .orderBy(desc(maintenanceReminders.createdAt));
  } catch (error) {
    console.error(
      "reminders full select failed (missing channel columns?); using legacy columns",
      error,
    );
    const legacy = (await db
      .select(reminderLegacyColumns)
      .from(maintenanceReminders)
      .where(inArray(maintenanceReminders.vehicleId, vehicleIds))
      .orderBy(desc(maintenanceReminders.createdAt))) as ReminderLegacyRow[];
    return legacy.map(withChannelDefaults);
  }
}

export async function listRemindersForUser(
  userId: string,
  options?: { vehicleId?: string; includeCompleted?: boolean },
): Promise<ReminderWithVehicle[]> {
  const userVehicles = await listVehiclesForUser(userId);
  if (userVehicles.length === 0) return [];

  const map = new Map(userVehicles.map((v) => [v.id, v]));
  let ids = userVehicles.map((v) => v.id);
  if (options?.vehicleId) {
    if (!map.has(options.vehicleId)) return [];
    ids = [options.vehicleId];
  }

  const rows = await selectRemindersForVehicles(ids);

  return rows
    .filter((row) =>
      options?.includeCompleted ? true : row.status === "active",
    )
    .map((row) => {
      const vehicle = map.get(row.vehicleId)!;
      return {
        ...row,
        vehicleMake: vehicle.make,
        vehicleModel: vehicle.model,
        currentKm: vehicle.currentKm,
        urgency: computeReminderUrgency(row, vehicle.currentKm),
      };
    })
    .sort((a, b) => {
      const rank = { overdue: 0, due_soon: 1, upcoming: 2, completed: 3 };
      return rank[a.urgency] - rank[b.urgency];
    });
}

export async function listRemindersForVehicle(
  userId: string,
  vehicleId: string,
): Promise<ReminderWithVehicle[]> {
  return listRemindersForUser(userId, { vehicleId, includeCompleted: true });
}

export async function getReminderForUser(
  userId: string,
  reminderId: string,
): Promise<MaintenanceReminder | null> {
  const db = await getDb();
  let row: MaintenanceReminder | undefined;
  try {
    const rows = await db
      .select()
      .from(maintenanceReminders)
      .where(eq(maintenanceReminders.id, reminderId))
      .limit(1);
    row = rows[0];
  } catch (error) {
    console.error(
      "reminder by id full select failed; using legacy columns",
      error,
    );
    const rows = await db
      .select(reminderLegacyColumns)
      .from(maintenanceReminders)
      .where(eq(maintenanceReminders.id, reminderId))
      .limit(1);
    row = rows[0] ? withChannelDefaults(rows[0] as ReminderLegacyRow) : undefined;
  }
  if (!row) return null;

  const vehicle = await getVehicleForUser(userId, row.vehicleId);
  if (!vehicle) return null;
  return row;
}

export async function createReminder(
  userId: string,
  input: ReminderInput,
): Promise<MaintenanceReminder> {
  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const flags = channelFlags(input);
  const inserted = await db
    .insert(maintenanceReminders)
    .values({
      vehicleId: input.vehicleId,
      type: input.type,
      title: normalizeOptional(input.title),
      triggerMode: input.triggerMode,
      dueDate:
        input.triggerMode === "mileage"
          ? null
          : normalizeOptional(input.dueDate),
      dueKm:
        input.triggerMode === "date"
          ? null
          : input.dueKm != null && !Number.isNaN(input.dueKm)
            ? input.dueKm
            : null,
      notifyDaysBefore: input.notifyDaysBefore,
      notifyKmBefore: input.notifyKmBefore,
      ...flags,
      note: normalizeOptional(input.note),
      status: "active",
    })
    .returning();

  const row = inserted[0];
  if (!row) throw new Error("CREATE_FAILED");
  return row;
}

export async function updateReminder(
  userId: string,
  reminderId: string,
  input: ReminderInput,
): Promise<MaintenanceReminder | null> {
  const existing = await getReminderForUser(userId, reminderId);
  if (!existing) return null;

  const vehicle = await getVehicleForUser(userId, input.vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const db = await getDb();
  const flags = channelFlags(input);
  const updated = await db
    .update(maintenanceReminders)
    .set({
      vehicleId: input.vehicleId,
      type: input.type,
      title: normalizeOptional(input.title),
      triggerMode: input.triggerMode,
      dueDate:
        input.triggerMode === "mileage"
          ? null
          : normalizeOptional(input.dueDate),
      dueKm:
        input.triggerMode === "date"
          ? null
          : input.dueKm != null && !Number.isNaN(input.dueKm)
            ? input.dueKm
            : null,
      notifyDaysBefore: input.notifyDaysBefore,
      notifyKmBefore: input.notifyKmBefore,
      ...flags,
      note: normalizeOptional(input.note),
      updatedAt: new Date(),
    })
    .where(eq(maintenanceReminders.id, reminderId))
    .returning();

  return updated[0] ?? null;
}

export async function completeReminder(
  userId: string,
  reminderId: string,
): Promise<MaintenanceReminder | null> {
  const existing = await getReminderForUser(userId, reminderId);
  if (!existing) return null;

  const db = await getDb();
  const updated = await db
    .update(maintenanceReminders)
    .set({
      status: "completed",
      completedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(maintenanceReminders.id, reminderId))
    .returning();

  return updated[0] ?? null;
}

export async function reopenReminder(
  userId: string,
  reminderId: string,
): Promise<MaintenanceReminder | null> {
  const existing = await getReminderForUser(userId, reminderId);
  if (!existing) return null;

  const db = await getDb();
  const updated = await db
    .update(maintenanceReminders)
    .set({
      status: "active",
      completedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(maintenanceReminders.id, reminderId))
    .returning();

  return updated[0] ?? null;
}

export async function deleteReminder(
  userId: string,
  reminderId: string,
): Promise<{ vehicleId: string } | null> {
  const existing = await getReminderForUser(userId, reminderId);
  if (!existing) return null;

  const db = await getDb();
  await db
    .delete(maintenanceReminders)
    .where(eq(maintenanceReminders.id, reminderId));
  return { vehicleId: existing.vehicleId };
}

function reminderLabel(reminder: MaintenanceReminder, locale: string): string {
  if (reminder.title?.trim()) return reminder.title.trim();
  const sr: Record<string, string> = {
    oil_change: "Zamena ulja",
    registration: "Registracija",
    tires: "Gume",
    service: "Servis",
  };
  const en: Record<string, string> = {
    oil_change: "Oil change",
    registration: "Registration",
    tires: "Tires",
    service: "Service",
  };
  const map = locale.startsWith("sr") ? sr : en;
  return map[reminder.type] ?? reminder.type;
}

function buildReminderMessage(candidate: ReminderNotifyCandidate) {
  const locale = candidate.userLocale || "en";
  const label = reminderLabel(candidate.reminder, locale);
  const vehicle = `${candidate.vehicleMake} ${candidate.vehicleModel}`;
  const urgency = computeReminderUrgency(
    candidate.reminder,
    candidate.currentKm,
  );
  const isSr = locale.startsWith("sr");

  const lines: string[] = [];
  if (candidate.reminder.dueDate) {
    lines.push(
      isSr
        ? `Rok (datum): ${candidate.reminder.dueDate}`
        : `Due date: ${candidate.reminder.dueDate}`,
    );
  }
  if (candidate.reminder.dueKm != null) {
    lines.push(
      isSr
        ? `Rok (km): ${candidate.reminder.dueKm.toLocaleString("sr-RS")} (trenutno ${candidate.currentKm.toLocaleString("sr-RS")} km)`
        : `Due mileage: ${candidate.reminder.dueKm.toLocaleString("en-GB")} km (now ${candidate.currentKm.toLocaleString("en-GB")} km)`,
    );
  }

  const statusLabel = isSr
    ? urgency === "overdue"
      ? "Prekoračen rok"
      : "Uskoro dospijeva"
    : urgency === "overdue"
      ? "Overdue"
      : "Due soon";

  const subject = isSr
    ? `Podsetnik: ${label} — ${vehicle}`
    : `Reminder: ${label} — ${vehicle}`;

  const greeting = candidate.userName
    ? isSr
      ? `Zdravo ${candidate.userName},`
      : `Hi ${candidate.userName},`
    : isSr
      ? "Zdravo,"
      : "Hi,";

  const intro = isSr
    ? `Podsetnik za održavanje je ${statusLabel.toLowerCase()}.`
    : `A maintenance reminder is ${statusLabel.toLowerCase()}.`;

  const text = [
    greeting,
    "",
    intro,
    "",
    `${isSr ? "Stavka" : "Item"}: ${label}`,
    `${isSr ? "Vozilo" : "Vehicle"}: ${vehicle}`,
    ...lines,
    candidate.reminder.note
      ? `${isSr ? "Napomena" : "Note"}: ${candidate.reminder.note}`
      : "",
    "",
    isSr
      ? "Otvorite CarCare Digital da označite kao završeno ili ažurirate rok."
      : "Open CarCare Digital to mark it done or update the due target.",
  ]
    .filter(Boolean)
    .join("\n");

  const html = `
    <div style="font-family:Segoe UI,sans-serif;line-height:1.5;color:#0c1016">
      <p>${greeting}</p>
      <p>${intro}</p>
      <p><strong>${label}</strong><br/>${vehicle}</p>
      <ul>${lines.map((l) => `<li>${l}</li>`).join("")}</ul>
      ${candidate.reminder.note ? `<p>${candidate.reminder.note}</p>` : ""}
      <p style="color:#5b6572;font-size:14px">${
        isSr
          ? "Otvorite CarCare Digital da označite kao završeno ili ažurirate rok."
          : "Open CarCare Digital to mark it done or update the due target."
      }</p>
    </div>
  `;

  return { subject, text, html };
}

function resolveAddress(
  channel: ReminderNotifyChannel,
  candidate: ReminderNotifyCandidate,
): string | null {
  if (channel === "push") return candidate.userId;
  if (channel === "email") return candidate.userEmail || null;
  const phone = candidate.userPhone?.trim();
  if (!phone) return null;
  return phone;
}

export async function listDueNotifyCandidates(): Promise<
  ReminderNotifyCandidate[]
> {
  const db = await getDb();
  type CandidateRow = {
    reminder: MaintenanceReminder;
    vehicleMake: string;
    vehicleModel: string;
    currentKm: number;
    userId: string;
    userEmail: string;
    userPhone: string | null;
    userLocale: string;
    userName: string | null;
    preferredChannel: string;
  };

  let rows: CandidateRow[] = [];
  try {
    rows = await db
      .select({
        reminder: maintenanceReminders,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        currentKm: vehicles.currentKm,
        userId: users.id,
        userEmail: users.email,
        userPhone: users.phone,
        userLocale: users.locale,
        userName: users.name,
        preferredChannel: users.preferredReminderChannel,
      })
      .from(maintenanceReminders)
      .innerJoin(vehicles, eq(maintenanceReminders.vehicleId, vehicles.id))
      .innerJoin(users, eq(vehicles.userId, users.id))
      .where(
        and(
          eq(maintenanceReminders.status, "active"),
          isNull(vehicles.archivedAt),
          or(
            eq(maintenanceReminders.notifyEmail, true),
            eq(maintenanceReminders.emailEnabled, true),
            eq(maintenanceReminders.notifyWhatsapp, true),
            eq(maintenanceReminders.notifyViber, true),
            eq(maintenanceReminders.notifyPush, true),
          ),
        ),
      );
  } catch (error) {
    console.error(
      "notify candidates full query failed; using legacy email-only path",
      error,
    );
    const legacy = (await db
      .select({
        ...reminderLegacyColumns,
        vehicleMake: vehicles.make,
        vehicleModel: vehicles.model,
        currentKm: vehicles.currentKm,
        userId: users.id,
        userEmail: users.email,
        userLocale: users.locale,
        userName: users.name,
      })
      .from(maintenanceReminders)
      .innerJoin(vehicles, eq(maintenanceReminders.vehicleId, vehicles.id))
      .innerJoin(users, eq(vehicles.userId, users.id))
      .where(
        and(
          eq(maintenanceReminders.status, "active"),
          isNull(vehicles.archivedAt),
          eq(maintenanceReminders.emailEnabled, true),
        ),
      )) as Array<
      ReminderLegacyRow & {
        vehicleMake: string;
        vehicleModel: string;
        currentKm: number;
        userId: string;
        userEmail: string;
        userLocale: string;
        userName: string | null;
      }
    >;
    rows = legacy.map((r) => ({
      reminder: withChannelDefaults(r),
      vehicleMake: r.vehicleMake,
      vehicleModel: r.vehicleModel,
      currentKm: r.currentKm,
      userId: r.userId,
      userEmail: r.userEmail,
      userPhone: null,
      userLocale: r.userLocale,
      userName: r.userName,
      preferredChannel: "email",
    }));
  }

  return rows
    .filter((row) =>
      shouldSendReminderNotification(row.reminder, row.currentKm),
    )
    .map((row) => ({
      reminder: row.reminder,
      vehicleMake: row.vehicleMake,
      vehicleModel: row.vehicleModel,
      currentKm: row.currentKm,
      userId: row.userId,
      userEmail: row.userEmail,
      userPhone: row.userPhone,
      userLocale: row.userLocale,
      userName: row.userName,
      preferredChannel: row.preferredChannel,
    }));
}

export async function processReminderNotifications(options?: {
  userId?: string;
}): Promise<{
  checked: number;
  sent: number;
  failed: number;
  skipped: number;
}> {
  let candidates = await listDueNotifyCandidates();
  if (options?.userId) {
    const db = await getDb();
    const owned = await db
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(eq(vehicles.userId, options.userId));
    const ownedIds = new Set(owned.map((v: { id: string }) => v.id));
    candidates = candidates.filter((c) => ownedIds.has(c.reminder.vehicleId));
  }

  let sent = 0;
  let failed = 0;
  let skipped = 0;
  const db = await getDb();

  for (const candidate of candidates) {
    const content = buildReminderMessage(candidate);
    const channels = orderNotifyChannels(
      enabledReminderChannels(candidate.reminder),
      candidate.preferredChannel,
    );

    let delivered = false;
    let anySkipped = false;
    let allFailed = true;

    // Web Push runs in addition to messaging channels (email/WhatsApp/Viber).
    if (channels.includes("push")) {
      const urgency = computeReminderUrgency(
        candidate.reminder,
        candidate.currentKm,
      );
      const type: PushNotificationType =
        candidate.reminder.type === "registration"
          ? "REGISTRATION_REMINDER"
          : candidate.reminder.triggerMode === "mileage"
            ? "MILEAGE_REMINDER"
            : "SERVICE_REMINDER";
      const days = daysUntilDue(candidate.reminder.dueDate);
      const milestone =
        days == null
          ? urgency === "overdue"
            ? "overdue"
            : `km-${candidate.reminder.dueKm ?? "x"}`
          : days <= 0
            ? "d0"
            : days <= 1
              ? "d1"
              : days <= 3
                ? "d3"
                : days <= 7
                  ? "d7"
                  : days <= 14
                    ? "d14"
                    : days <= 30
                      ? "d30"
                      : `d${days}`;
      const dueKey =
        candidate.reminder.dueDate ||
        (candidate.reminder.dueKm != null
          ? `km${candidate.reminder.dueKm}`
          : "na");

      const pushResult = await sendNotificationToUser({
        userId: candidate.userId,
        type,
        title: content.subject,
        body: content.text.slice(0, 280),
        url: `/${candidate.userLocale || "en"}/app/reminders`,
        locale: candidate.userLocale,
        dedupeKey: `reminder:${candidate.reminder.id}:${dueKey}:${milestone}`,
        metadata: {
          reminderId: candidate.reminder.id,
          vehicleId: candidate.reminder.vehicleId,
        },
      });

      if (pushResult.pushed > 0 || pushResult.notificationId) {
        allFailed = false;
        delivered = true;
        sent += 1;
      } else if (pushResult.skipped) {
        anySkipped = true;
        allFailed = false;
      }
    }

    for (const channel of channels) {
      if (channel === "push") continue;

      const to = resolveAddress(channel, candidate);
      if (!to) continue;

      const provider = getChannelProvider(channel);
      if (!provider) continue;

      const result = await provider.send({
        to,
        subject: content.subject,
        body: content.text,
        html: content.html,
        meta: { reminderId: candidate.reminder.id, channel },
      });

      if (!result.ok) {
        continue;
      }

      allFailed = false;
      if (result.skipped) {
        anySkipped = true;
        continue;
      }

      delivered = true;
      sent += 1;
      break;
    }

    if (!delivered && anySkipped) skipped += 1;
    if (!delivered && allFailed && channels.length > 0) failed += 1;

    if (delivered || anySkipped) {
      const now = new Date();
      await db
        .update(maintenanceReminders)
        .set({
          lastNotifiedAt: now,
          lastEmailSentAt: now,
          updatedAt: now,
        })
        .where(eq(maintenanceReminders.id, candidate.reminder.id));
    }
  }

  return {
    checked: candidates.length,
    sent,
    failed,
    skipped,
  };
}

/** @deprecated alias — cron + UI still call this name */
export async function processReminderEmails(options?: { userId?: string }) {
  return processReminderNotifications(options);
}

/** @deprecated */
export async function listDueEmailCandidates() {
  return listDueNotifyCandidates();
}
