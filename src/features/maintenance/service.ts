import { and, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  maintenanceReminders,
  users,
  vehicles,
  type MaintenanceReminder,
} from "@/lib/db/schema";
import {
  getVehicleForUser,
  listVehiclesForUser,
} from "@/features/vehicles/service";
import type { ReminderInput } from "./validators";
import {
  computeReminderUrgency,
  shouldSendReminderEmail,
  type ReminderUrgency,
} from "./status";
import { sendEmail } from "@/lib/email/send";
import { isNull } from "drizzle-orm";

export type ReminderWithVehicle = MaintenanceReminder & {
  vehicleMake: string;
  vehicleModel: string;
  currentKm: number;
  urgency: ReminderUrgency;
};

export type ReminderEmailCandidate = {
  reminder: MaintenanceReminder;
  vehicleMake: string;
  vehicleModel: string;
  currentKm: number;
  userEmail: string;
  userLocale: string;
  userName: string | null;
};

function normalizeOptional(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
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

  const db = await getDb();
  const rows: MaintenanceReminder[] = await db
    .select()
    .from(maintenanceReminders)
    .where(inArray(maintenanceReminders.vehicleId, ids))
    .orderBy(desc(maintenanceReminders.createdAt));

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
  const rows = await db
    .select()
    .from(maintenanceReminders)
    .where(eq(maintenanceReminders.id, reminderId))
    .limit(1);
  const row = rows[0];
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
      emailEnabled: input.emailEnabled,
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
      emailEnabled: input.emailEnabled,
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

function reminderLabel(
  reminder: MaintenanceReminder,
  locale: string,
): string {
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

function buildReminderEmail(candidate: ReminderEmailCandidate) {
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

export async function listDueEmailCandidates(): Promise<ReminderEmailCandidate[]> {
  const db = await getDb();
  type CandidateRow = {
    reminder: MaintenanceReminder;
    vehicleMake: string;
    vehicleModel: string;
    currentKm: number;
    userEmail: string;
    userLocale: string;
    userName: string | null;
    archivedAt: Date | null;
  };

  const rows: CandidateRow[] = await db
    .select({
      reminder: maintenanceReminders,
      vehicleMake: vehicles.make,
      vehicleModel: vehicles.model,
      currentKm: vehicles.currentKm,
      userEmail: users.email,
      userLocale: users.locale,
      userName: users.name,
      archivedAt: vehicles.archivedAt,
    })
    .from(maintenanceReminders)
    .innerJoin(vehicles, eq(maintenanceReminders.vehicleId, vehicles.id))
    .innerJoin(users, eq(vehicles.userId, users.id))
    .where(
      and(
        eq(maintenanceReminders.status, "active"),
        eq(maintenanceReminders.emailEnabled, true),
        isNull(vehicles.archivedAt),
      ),
    );

  return rows
    .filter((row) =>
      shouldSendReminderEmail(row.reminder, row.currentKm),
    )
    .map((row) => ({
      reminder: row.reminder,
      vehicleMake: row.vehicleMake,
      vehicleModel: row.vehicleModel,
      currentKm: row.currentKm,
      userEmail: row.userEmail,
      userLocale: row.userLocale,
      userName: row.userName,
    }));
}

export async function processReminderEmails(options?: {
  userId?: string;
}): Promise<{
  checked: number;
  sent: number;
  failed: number;
  skipped: number;
}> {
  let candidates = await listDueEmailCandidates();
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
    const content = buildReminderEmail(candidate);
    const result = await sendEmail({
      to: candidate.userEmail,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    if (!result.ok) {
      failed += 1;
      continue;
    }

    if (result.skipped) skipped += 1;
    else sent += 1;

    await db
      .update(maintenanceReminders)
      .set({
        lastEmailSentAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(maintenanceReminders.id, candidate.reminder.id));
  }

  return {
    checked: candidates.length,
    sent,
    failed,
    skipped,
  };
}
