"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { can } from "@/features/admin/rbac";
import { adminBroadcastNotification } from "@/features/admin/push-admin";
import { adminSendNotificationSchema } from "@/features/push/validators";
import { rateLimit } from "@/lib/security/rate-limit";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

export async function adminSendPushAction(formData: FormData) {
  const locale = String(formData.get("locale") || "en");
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "comms:write")) {
    redirect(`/${locale}/admin/notifications?error=forbidden`);
  }

  const limited = rateLimit(`admin:push:${admin.id}`, 20, 60_000);
  if (!limited.ok) {
    redirect(`/${locale}/admin/notifications?error=rate`);
  }

  const parsed = adminSendNotificationSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    url: formData.get("url") || undefined,
    target: formData.get("target"),
    userId: formData.get("userId") || undefined,
    confirm: formData.get("confirm") === "1",
  });

  if (!parsed.success) {
    redirect(`/${locale}/admin/notifications?error=validation`);
  }

  let adminUserId = parsed.data.userId;
  if (parsed.data.target === "test_self") {
    const db = await getDb();
    const rows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, admin.email))
      .limit(1);
    adminUserId = rows[0]?.id;
    if (!adminUserId) {
      redirect(`/${locale}/admin/notifications?error=no_user`);
    }
  }

  const result = await adminBroadcastNotification({
    title: parsed.data.title,
    body: parsed.data.body,
    url: parsed.data.url,
    target: parsed.data.target,
    userId: parsed.data.userId || adminUserId,
    adminUserId: adminUserId || admin.id,
    confirm: parsed.data.confirm,
  });

  if ("needsConfirm" in result && result.needsConfirm) {
    const q = new URLSearchParams({
      confirm: String(result.audience),
      title: parsed.data.title,
      body: parsed.data.body,
      target: parsed.data.target,
      url: parsed.data.url || "",
    });
    redirect(`/${locale}/admin/notifications?${q.toString()}`);
  }

  redirect(`/${locale}/admin/notifications?sent=${result.audience}&ok=1`);
}
