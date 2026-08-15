import type {
  MaintenanceReminder,
  ReminderNotifyChannel,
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

type ReminderChannelFlags = Pick<
  MaintenanceReminder,
  "emailEnabled" | "notifyEmail" | "notifyWhatsapp" | "notifyViber"
> & { notifyPush?: boolean | null };

export function reminderHasAnyChannel(reminder: ReminderChannelFlags): boolean {
  return (
    reminder.notifyEmail ||
    reminder.emailEnabled ||
    reminder.notifyWhatsapp ||
    reminder.notifyViber ||
    reminder.notifyPush !== false
  );
}

export function enabledReminderChannels(
  reminder: ReminderChannelFlags,
): ReminderNotifyChannel[] {
  const channels: ReminderNotifyChannel[] = [];
  if (reminder.notifyEmail || reminder.emailEnabled) channels.push("email");
  if (reminder.notifyWhatsapp) channels.push("whatsapp");
  if (reminder.notifyViber) channels.push("viber");
  if (reminder.notifyPush !== false) channels.push("push");
  return channels;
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

function lastNotifyTime(reminder: MaintenanceReminder): Date | null {
  const a = reminder.lastNotifiedAt
    ? new Date(reminder.lastNotifiedAt).getTime()
    : 0;
  const b = reminder.lastEmailSentAt
    ? new Date(reminder.lastEmailSentAt).getTime()
    : 0;
  const max = Math.max(a, b);
  return max > 0 ? new Date(max) : null;
}

/** True when a notification should fire (due soon or overdue), with cooldown. */
export function shouldSendReminderNotification(
  reminder: MaintenanceReminder,
  currentKm: number,
  cooldownHours = 72,
): boolean {
  if (reminder.status !== "active") return false;
  if (!reminderHasAnyChannel(reminder)) return false;

  const urgency = computeReminderUrgency(reminder, currentKm);
  if (urgency !== "due_soon" && urgency !== "overdue") return false;

  const last = lastNotifyTime(reminder);
  if (last) {
    const elapsed = Date.now() - last.getTime();
    if (elapsed < cooldownHours * 60 * 60 * 1000) return false;
  }

  return true;
}

/** @deprecated use shouldSendReminderNotification */
export function shouldSendReminderEmail(
  reminder: MaintenanceReminder,
  currentKm: number,
  cooldownHours = 72,
): boolean {
  return shouldSendReminderNotification(reminder, currentKm, cooldownHours);
}

export function daysUntilDue(dueDate: string | null): number | null {
  if (!dueDate) return null;
  return daysUntil(dueDate);
}

/** Prefer user's preferred channel, then push, then regional messaging order. */
export function orderNotifyChannels(
  enabled: ReminderNotifyChannel[],
  preferred?: string | null,
): ReminderNotifyChannel[] {
  const priority: ReminderNotifyChannel[] = [
    "push",
    "viber",
    "whatsapp",
    "email",
  ];
  const set = new Set(enabled);
  const ordered: ReminderNotifyChannel[] = [];
  if (
    preferred === "email" ||
    preferred === "whatsapp" ||
    preferred === "viber" ||
    preferred === "push"
  ) {
    if (set.has(preferred)) ordered.push(preferred);
  }
  for (const ch of priority) {
    if (set.has(ch) && !ordered.includes(ch)) ordered.push(ch);
  }
  return ordered;
}
