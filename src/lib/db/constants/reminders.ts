/** Client-safe reminder enums. */

export const REMINDER_TYPES = [
  "oil_change",
  "registration",
  "tires",
  "service",
] as const;

export type ReminderType = (typeof REMINDER_TYPES)[number];

export const REMINDER_TRIGGERS = ["date", "mileage", "both"] as const;
export type ReminderTrigger = (typeof REMINDER_TRIGGERS)[number];

export const REMINDER_STATUSES = ["active", "completed"] as const;
export type ReminderStatus = (typeof REMINDER_STATUSES)[number];

export const REMINDER_NOTIFY_CHANNELS = [
  "email",
  "whatsapp",
  "viber",
  "push",
] as const;
export type ReminderNotifyChannel = (typeof REMINDER_NOTIFY_CHANNELS)[number];
