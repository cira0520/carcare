import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  locale: z.enum(["en", "sr", "de"]),
  name: z.string().trim().max(120).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
});

export const profileSchema = z.object({
  name: z.string().trim().max(120).optional().or(z.literal("")),
  locale: z.enum(["en", "sr", "de"]),
  theme: z.enum(["light", "dark"]),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .or(z.literal(""))
    .refine(
      (v) => !v || /^[+0-9()\s-]{6,40}$/.test(v),
      "invalid_phone",
    ),
  preferredReminderChannel: z.enum(["email", "whatsapp", "viber"]).default("email"),
  notifyEmail: z.boolean().default(true),
  notifyWhatsapp: z.boolean().default(false),
  notifyViber: z.boolean().default(false),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
