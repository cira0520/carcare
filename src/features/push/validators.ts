import { z } from "zod";

export const pushSubscribeSchema = z.object({
  endpoint: z.string().url().max(2000),
  keys: z.object({
    p256dh: z.string().min(20).max(500),
    auth: z.string().min(8).max(200),
  }),
  locale: z.enum(["en", "sr", "de"]).optional(),
});

export const pushUnsubscribeSchema = z.object({
  endpoint: z.string().url().max(2000),
});

export const pushPreferencesSchema = z.object({
  notifyPush: z.boolean().optional(),
  preferences: z
    .object({
      service: z.boolean().optional(),
      registration: z.boolean().optional(),
      vehicle: z.boolean().optional(),
      dtc: z.boolean().optional(),
      billing: z.boolean().optional(),
      security: z.boolean().optional(),
      marketing: z.boolean().optional(),
    })
    .optional(),
});

export const adminSendNotificationSchema = z.object({
  title: z.string().trim().min(1).max(200),
  body: z.string().trim().min(1).max(1000),
  url: z.string().trim().max(500).optional(),
  target: z.enum([
    "all_push",
    "free",
    "paid",
    "user",
    "test_self",
  ]),
  userId: z.string().uuid().optional(),
  confirm: z.boolean().optional(),
});
