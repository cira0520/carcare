import type {
  PushNotificationType,
  PushPreferenceKey,
  PushPreferences,
} from "@/lib/db/schema/push-notifications";
import { DEFAULT_PUSH_PREFERENCES } from "@/lib/db/schema/push-notifications";

export type PushPayload = {
  title: string;
  body: string;
  url?: string;
  icon?: string;
  badge?: string;
  notificationId?: string;
  type?: PushNotificationType;
  tag?: string;
};

const TYPE_TO_PREF: Partial<Record<PushNotificationType, PushPreferenceKey>> = {
  SERVICE_REMINDER: "service",
  REGISTRATION_REMINDER: "registration",
  MILEAGE_REMINDER: "service",
  VEHICLE_ALERT: "vehicle",
  VEHICLE_UPDATED: "vehicle",
  SERVICE_RECORD_ADDED: "vehicle",
  DTC_ALERT: "dtc",
  AI_ANALYSIS_COMPLETE: "dtc",
  SUBSCRIPTION_EXPIRING: "billing",
  SUBSCRIPTION_EXPIRED: "billing",
  PAYMENT_SUCCESS: "billing",
  PAYMENT_FAILED: "billing",
  SECURITY_ALERT: "security",
  SYSTEM_NOTIFICATION: "security",
  MARKETING: "marketing",
  TEST: "security",
};

export function mergePushPreferences(
  raw: Partial<PushPreferences> | null | undefined,
): PushPreferences {
  return { ...DEFAULT_PUSH_PREFERENCES, ...(raw ?? {}) };
}

export function preferenceAllowsType(
  prefs: Partial<PushPreferences> | null | undefined,
  type: PushNotificationType,
): boolean {
  const merged = mergePushPreferences(prefs);
  const key = TYPE_TO_PREF[type];
  if (!key) return true;
  return Boolean(merged[key]);
}

/** Only allow same-origin relative paths for notification click URLs. */
export function sanitizeNotificationUrl(
  url: string | null | undefined,
  locale = "en",
): string {
  const fallback = `/${locale}/app`;
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("://") || trimmed.includes("\\")) return fallback;
  return trimmed.slice(0, 500);
}

export function sanitizeText(value: string, max: number): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

export function detectDeviceType(userAgent: string | null | undefined): string {
  const ua = (userAgent || "").toLowerCase();
  if (/ipad|tablet/.test(ua)) return "tablet";
  if (/mobi|iphone|android/.test(ua)) return "mobile";
  return "desktop";
}

export function detectBrowser(userAgent: string | null | undefined): string {
  const ua = userAgent || "";
  if (/Edg\//.test(ua)) return "edge";
  if (/Firefox\//.test(ua)) return "firefox";
  if (/Chrome\//.test(ua) && !/Edg\//.test(ua)) return "chrome";
  if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return "safari";
  return "other";
}
