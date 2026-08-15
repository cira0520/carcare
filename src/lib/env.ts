import { z } from "zod";

/**
 * Central env schema. Production requires the values the app cannot run
 * without, so a misconfigured deploy fails at boot instead of throwing on the
 * first request that happens to need them.
 */

const isProduction = process.env.NODE_ENV === "production";

/** Required in production, optional locally (PGlite / stub providers). */
function requiredInProduction(min = 1) {
  const base = z.string().trim().min(min);
  return isProduction ? base : base.optional();
}

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

  DATABASE_URL: requiredInProduction(),
  /** Protects /api/cron/* — without it scheduled endpoints are open. */
  CRON_SECRET: requiredInProduction(16),

  STORAGE_PROVIDER: z.string().default("s3"),
  STORAGE_BUCKET: z.string().optional(),
  STORAGE_REGION: z.string().optional(),
  STORAGE_ENDPOINT: z.string().optional(),
  STORAGE_ACCESS_KEY_ID: z.string().optional(),
  STORAGE_SECRET_ACCESS_KEY: z.string().optional(),
  STORAGE_FORCE_PATH_STYLE: z
    .string()
    .optional()
    .transform((v) => v === "true" || v === "1"),
  STORAGE_PUBLIC_URL: z.string().optional(),

  // Optional integrations — features degrade instead of failing when unset.
  LEMON_SQUEEZY_API_KEY: z.string().optional(),
  LEMON_SQUEEZY_WEBHOOK_SECRET: z.string().optional(),
  LEMON_SQUEEZY_STORE_ID: z.string().optional(),
  PAYMENT_PROVIDER: z.string().optional(),
  PAYMENT_MODE: z.string().optional(),
  FASTSPRING_USERNAME: z.string().optional(),
  FASTSPRING_PASSWORD: z.string().optional(),
  FASTSPRING_WEBHOOK_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  AI_SERVICE_URL: z.string().optional(),
  AI_JWT_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().optional(),
  VAPID_PUBLIC_KEY: z.string().optional(),
  VAPID_PRIVATE_KEY: z.string().optional(),
  VAPID_SUBJECT: z.string().optional(),
  SENTRY_DSN: z.string().optional(),
  ADMIN_BOOTSTRAP_EMAIL: z.string().optional(),
  ADMIN_BOOTSTRAP_PASSWORD: z.string().optional(),
  ADMIN_2FA_TICKET_SECRET: z.string().optional(),
  AUTH_SECRET: z.string().optional(),
  UMAMI_API_URL: z.string().optional(),
  UMAMI_API_TOKEN: z.string().optional(),
  UMAMI_USERNAME: z.string().optional(),
  UMAMI_PASSWORD: z.string().optional(),
});

const publicEnvSchema = z.object({
  NEXT_PUBLIC_APP_URL: z.string().optional(),
  NEXT_PUBLIC_APP_NAME: z.string().default("CarCare Digital"),
  NEXT_PUBLIC_DEFAULT_LOCALE: z.enum(["sr", "en", "de"]).default("sr"),
  NEXT_PUBLIC_UMAMI_URL: z.string().optional(),
  NEXT_PUBLIC_UMAMI_WEBSITE_ID: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type PublicEnv = z.infer<typeof publicEnvSchema>;

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedServerEnv) return cachedServerEnv;

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = Object.entries(parsed.error.flatten().fieldErrors)
      .map(([key, errors]) => `${key}: ${errors?.join(", ")}`)
      .join("\n  ");
    throw new Error(`Invalid environment configuration:\n  ${missing}`);
  }

  cachedServerEnv = parsed.data;
  return cachedServerEnv;
}

/**
 * Call once during server startup so configuration problems surface
 * immediately rather than on the first request that touches them.
 */
export function assertServerEnv(): void {
  getServerEnv();
}

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_DEFAULT_LOCALE: process.env.NEXT_PUBLIC_DEFAULT_LOCALE,
    NEXT_PUBLIC_UMAMI_URL: process.env.NEXT_PUBLIC_UMAMI_URL,
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
  });
}
