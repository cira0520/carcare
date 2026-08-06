import { NextResponse } from "next/server";
import {
  getAdminSessionUser,
  getAdminSessionUserFromToken,
  type AdminSessionUser,
} from "@/features/admin/auth/session";
import { jsonError } from "@/lib/api/auth";
import { permissionsFor } from "@/features/admin/rbac";

function bearerToken(request?: Request): string | null {
  if (!request) return null;
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}

export function publicAdmin(admin: AdminSessionUser) {
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    totpEnabled: admin.totpEnabled,
    permissions: permissionsFor(admin.role),
  };
}

export async function requireApiAdmin(request?: Request): Promise<
  | { admin: AdminSessionUser; error: null }
  | { admin: null; error: NextResponse }
> {
  const token = bearerToken(request);
  const admin = token
    ? await getAdminSessionUserFromToken(token)
    : await getAdminSessionUser();

  if (!admin) {
    return {
      admin: null,
      error: jsonError("unauthorized", 401, "Unauthorized"),
    };
  }
  return { admin, error: null };
}

export { bearerToken };
