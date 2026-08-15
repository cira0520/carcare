import { describe, expect, it } from "vitest";
import {
  detectBrowser,
  detectDeviceType,
  mergePushPreferences,
  preferenceAllowsType,
  sanitizeNotificationUrl,
  sanitizeText,
} from "@/features/push/types";
import {
  enabledReminderChannels,
  orderNotifyChannels,
  reminderHasAnyChannel,
  shouldSendReminderNotification,
} from "@/features/maintenance/status";
import type { MaintenanceReminder } from "@/lib/db/schema";

describe("push helpers", () => {
  it("sanitizes notification URLs to same-origin paths", () => {
    expect(sanitizeNotificationUrl("/sr/app", "en")).toBe("/sr/app");
    expect(sanitizeNotificationUrl("https://evil.com", "sr")).toBe("/sr/app");
    expect(sanitizeNotificationUrl("//evil.com", "en")).toBe("/en/app");
    expect(sanitizeNotificationUrl(undefined, "de")).toBe("/de/app");
  });

  it("sanitizes text length and control chars", () => {
    expect(sanitizeText("  hello\u0000world  ", 8)).toBe("hellowor");
  });

  it("merges preferences with marketing off by default", () => {
    const prefs = mergePushPreferences({ service: false } as never);
    expect(prefs.service).toBe(false);
    expect(prefs.marketing).toBe(false);
    expect(prefs.security).toBe(true);
  });

  it("gates marketing vs security preference keys", () => {
    const prefs = mergePushPreferences({
      marketing: false,
      security: true,
    } as Partial<import("@/lib/db/schema/push-notifications").PushPreferences>);
    expect(preferenceAllowsType(prefs, "MARKETING")).toBe(false);
    expect(preferenceAllowsType(prefs, "SECURITY_ALERT")).toBe(true);
  });

  it("detects browser and device type from UA", () => {
    expect(detectBrowser("Mozilla/5.0 Chrome/120.0.0.0")).toBe("chrome");
    expect(detectDeviceType("iPhone")).toBe("mobile");
    expect(detectDeviceType("Windows NT")).toBe("desktop");
  });
});

describe("reminder channels with push", () => {
  const base = {
    id: "00000000-0000-0000-0000-000000000001",
    vehicleId: "00000000-0000-0000-0000-000000000002",
    type: "service",
    title: "Service",
    triggerMode: "mileage",
    dueDate: null,
    dueKm: 130000,
    notifyDaysBefore: 14,
    notifyKmBefore: 500,
    emailEnabled: false,
    notifyEmail: false,
    notifyWhatsapp: false,
    notifyViber: false,
    notifyPush: true,
    lastEmailSentAt: null,
    lastNotifiedAt: null,
    status: "active",
    completedAt: null,
    note: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  } as MaintenanceReminder;

  it("includes push in enabled channels", () => {
    expect(reminderHasAnyChannel(base)).toBe(true);
    expect(enabledReminderChannels(base)).toEqual(["push"]);
  });

  it("orders push ahead of messaging when preferred unset", () => {
    expect(orderNotifyChannels(["email", "push", "viber"], null)[0]).toBe(
      "push",
    );
  });

  it("fires when mileage is within threshold and not cooled down", () => {
    expect(shouldSendReminderNotification(base, 129600)).toBe(true);
    expect(shouldSendReminderNotification(base, 120000)).toBe(false);
  });

  it("respects cooldown after last notify", () => {
    const cooled = {
      ...base,
      lastNotifiedAt: new Date(),
    } as MaintenanceReminder;
    expect(shouldSendReminderNotification(cooled, 129600)).toBe(false);
  });
});
