import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { can } from "@/features/admin/rbac";
import { exportUsersCsv } from "@/features/admin/users";
import { exportWorkshopsCsv } from "@/features/admin/workshops";

async function guard(permission: "users:read" | "workshops:read") {
  const admin = await getAdminSessionUser();
  if (!admin || !can(admin.role, permission)) {
    return null;
  }
  return admin;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ type: string }> },
) {
  const { type } = await context.params;

  if (type === "users") {
    if (!(await guard("users:read"))) {
      return jsonError("unauthorized", 401, "Unauthorized");
    }
    const csv = await exportUsersCsv();
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="users.csv"',
      },
    });
  }

  if (type === "workshops") {
    if (!(await guard("workshops:read"))) {
      return jsonError("unauthorized", 401, "Unauthorized");
    }
    const csv = await exportWorkshopsCsv();
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="workshops.csv"',
      },
    });
  }

  return jsonError("not_found", 404, "Export type not found");
}
