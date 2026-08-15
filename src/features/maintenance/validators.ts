import { z } from "zod";
import {
  REMINDER_NOTIFY_CHANNELS,
  REMINDER_TRIGGERS,
  REMINDER_TYPES,
} from "@/lib/db/schema/maintenance-reminders";

export const reminderInputSchema = z
  .object({
    vehicleId: z.string().uuid(),
    type: z.enum(REMINDER_TYPES),
    title: z.string().trim().max(160).optional().or(z.literal("")),
    triggerMode: z.enum(REMINDER_TRIGGERS),
    dueDate: z.string().optional().or(z.literal("")),
    dueKm: z.coerce.number().int().min(0).max(10_000_000).optional().nullable(),
    notifyDaysBefore: z.coerce.number().int().min(0).max(365).default(14),
    notifyKmBefore: z.coerce.number().int().min(0).max(50_000).default(500),
    notifyEmail: z.boolean().default(true),
    notifyWhatsapp: z.boolean().default(false),
    notifyViber: z.boolean().default(false),
    notifyPush: z.boolean().default(true),
    note: z.string().trim().max(2000).optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.triggerMode === "date" || data.triggerMode === "both") {
      if (!data.dueDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["dueDate"],
          message: "due_date_required",
        });
      }
    }
    if (data.triggerMode === "mileage" || data.triggerMode === "both") {
      if (data.dueKm == null || Number.isNaN(data.dueKm)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["dueKm"],
          message: "due_km_required",
        });
      }
    }
    if (
      !data.notifyEmail &&
      !data.notifyWhatsapp &&
      !data.notifyViber &&
      !data.notifyPush
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["notifyEmail"],
        message: "channel_required",
      });
    }
  });

export type ReminderInput = z.infer<typeof reminderInputSchema>;

export { REMINDER_NOTIFY_CHANNELS };
