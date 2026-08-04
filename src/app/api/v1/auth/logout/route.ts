import { NextResponse } from "next/server";
import { destroySession, destroySessionToken } from "@/lib/auth/session";
import { jsonError, requireApiUser } from "@/lib/api/auth";

export async function POST(request: Request) {
  const { error } = await requireApiUser(request);
  if (error) return error;

  const header = request.headers.get("authorization");
  const match = header ? /^Bearer\s+(.+)$/i.exec(header.trim()) : null;
  if (match?.[1]) {
    await destroySessionToken(match[1].trim());
  } else {
    // Cookie-authenticated caller: revoke the session row and clear the cookie.
    await destroySession();
  }

  return NextResponse.json({ data: { ok: true } });
}

export async function GET() {
  return jsonError("Method not allowed", 405);
}
