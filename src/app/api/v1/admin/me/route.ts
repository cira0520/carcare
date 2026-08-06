import { NextResponse } from "next/server";
import { publicAdmin, requireApiAdmin } from "@/lib/api/admin-auth";

export async function GET(request: Request) {
  const { admin, error } = await requireApiAdmin(request);
  if (error) return error;
  return NextResponse.json({ data: { admin: publicAdmin(admin) } });
}
