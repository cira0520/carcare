import { NextResponse } from "next/server";
import { adminApiLogout } from "@/features/admin/auth/mobile-api";
import { bearerToken } from "@/lib/api/admin-auth";
import { jsonError } from "@/lib/api/auth";
import { clientIpFromHeaders } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const token = bearerToken(request);
    await adminApiLogout(token, { ip: clientIpFromHeaders(request.headers) });
    return NextResponse.json({ data: { ok: true } });
  } catch {
    return jsonError("server_error", 500, "Server error");
  }
}
