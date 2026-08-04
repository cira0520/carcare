import { notFound, redirect } from "next/navigation";
import { can, type AdminPermission } from "@/features/admin/rbac";
import { getAdminSessionUser, type AdminSessionUser } from "./session";

/**
 * Page-level admin guard. The panel shell authenticates, but each page must
 * also authorize: navigation hiding a link does not stop a direct URL visit.
 * Missing permission renders 404 rather than 403 so the panel does not
 * enumerate features a role cannot use.
 */
export async function requireAdminPage(
  locale: string,
  permission?: AdminPermission,
): Promise<AdminSessionUser> {
  const admin = await getAdminSessionUser();
  if (!admin) {
    redirect(`/api/admin/session/clear?locale=${encodeURIComponent(locale)}`);
  }
  if (permission && !can(admin.role, permission)) {
    notFound();
  }
  return admin;
}
