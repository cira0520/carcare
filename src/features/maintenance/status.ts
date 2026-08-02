import type {
  MaintenanceReminder,
  ReminderTrigger,
} from "@/lib/db/schema/maintenance-reminders";

export type ReminderUrgency = "upcoming" | "due_soon" | "overdue" | "completed";

function parseDateOnly(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function todayDateOnly() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function daysUntil(dueDate: string) {
  const due = parseDateOnly(dueDate);
  const today = todayDateOnly();
  return Math.round((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeReminderUrgency(
  reminder: Pick<
    MaintenanceReminder,
    | "status"
    | "triggerMode"
    | "dueDate"
    | "dueKm"
    | "notifyDaysBefore"
    | "notifyKmBefore"
  >,
  currentKm: number,
): ReminderUrgency {
  if (reminder.status === "completed") return "completed";

  const mode = reminder.triggerMode as ReminderTrigger;
  let dateOverdue = false;
  let dateSoon = false;
  let kmOverdue = false;
  let kmSoon = false;

  if ((mode === "date" || mode === "both") && reminder.dueDate) {
    const days = daysUntil(reminder.dueDate);
    dateOverdue = days < 0;
    dateSoon = days >= 0 && days <= reminder.notifyDaysBefore;
  }

  if ((mode === "mileage" || mode === "both") && reminder.dueKm != null) {
    const remaining = reminder.dueKm - currentKm;
    kmOverdue = remaining < 0;
    kmSoon = remaining >= 0 && remaining <= reminder.notifyKmBefore;
  }

  if (dateOverdue || kmOverdue) return "overdue";
  if (dateSoon || kmSoon) return "due_soon";
  return "upcoming";
}

/** True when email should fire (due soon or overdue), with cooldown. */
export function shouldSendReminderEmail(
  reminder: MaintenanceReminder,
  currentKm: number,
  cooldownHours = 72,
): boolean {
  if (!reminder.emailEnabled || reminder.status !== "active") return false;

  const urgency = computeReminderUrgency(reminder, currentKm);
  if (urgency !== "due_soon" && urgency !== "overdue") return false;

  if (reminder.lastEmailSentAt) {
    const elapsed =
      Date.now() - new Date(reminder.lastEmailSentAt).getTime();
    if (elapsed < cooldownHours * 60 * 60 * 1000) return false;
  }

  return true;
}

export function daysUntilDue(dueDate: string | null): number | null {
  if (!dueDate) return null;
  return daysUntil(dueDate);
}
