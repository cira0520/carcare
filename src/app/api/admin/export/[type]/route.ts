import { NextResponse } from "next/server";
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
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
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
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    const csv = await exportWorkshopsCsv();
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="workshops.csv"',
      },
    });
  }

  return NextResponse.json({ error: "not_found" }, { status: 404 });
}
