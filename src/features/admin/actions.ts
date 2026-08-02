"use server";

import { redirect } from "next/navigation";
import { isUserPlan } from "@/features/billing/plans";
import { writeAuditLog } from "./audit";
import { getAdminSessionUser, requestMeta } from "./auth/session";
import { can } from "./rbac";
import {
  resetUserPasswordAdmin,
  softDeleteUserAdmin,
  updateUserAdmin,
} from "./users";
import { updateWorkshopAdmin } from "./workshops";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { WORKSHOP_PLANS } from "@/lib/db/schema/workshop";

export async function adminUpdateUserAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:write")) {
    throw new Error("forbidden");
  }
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const planRaw = String(formData.get("plan") || "");
  const status = String(formData.get("status") || "");
  const name = String(formData.get("name") || "") || null;
  const country = String(formData.get("country") || "") || null;
  const meta = await requestMeta();
  await updateUserAdmin(
    admin.id,
    userId,
    {
      name,
      country,
      status: status || undefined,
      plan: isUserPlan(planRaw) ? planRaw : undefined,
    },
    meta.ip,
  );
  redirect(`/${locale}/admin/users/${userId}`);
}

export async function adminResetPasswordAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:write")) throw new Error("forbidden");
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const password = String(formData.get("password") || "");
  if (password.length < 8) throw new Error("validation");
  const meta = await requestMeta();
  await resetUserPasswordAdmin(admin.id, userId, password, meta.ip);
  redirect(`/${locale}/admin/users/${userId}?pw=1`);
}

export async function adminDeleteUserAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "users:delete")) throw new Error("forbidden");
  const userId = String(formData.get("userId") || "");
  const locale = String(formData.get("locale") || "en");
  const confirm = String(formData.get("confirm") || "");
  if (confirm !== "DELETE") throw new Error("validation");
  const meta = await requestMeta();
  await softDeleteUserAdmin(admin.id, userId, meta.ip);
  redirect(`/${locale}/admin/users`);
}

export async function adminUpdateWorkshopAction(formData: FormData) {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, "workshops:write")) throw new Error("forbidden");
  const id = String(formData.get("workshopId") || "");
  const locale = String(formData.get("locale") || "en");
  const planRaw = String(formData.get("plan") || "");
  const name = String(formData.get("name") || "");
  const archived = String(formData.get("archived") || "") === "1";
  const plan = (WORKSHOP_PLANS as readonly string[]).includes(planRaw)
    ? (planRaw as WorkshopPlan)
    : undefined;
  const meta = await requestMeta();
  await updateWorkshopAdmin(
    admin.id,
    id,
    { plan, name: name || undefined, archived },
    meta.ip,
  );
  await writeAuditLog({
    adminId: admin.id,
    action: "workshop.update_form",
    entityType: "workshop",
    entityId: id,
    ip: meta.ip,
  });
  redirect(`/${locale}/admin/workshops/${id}`);
}
