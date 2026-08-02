import { NextResponse } from "next/server";
import {
  getSessionUser,
  getUserFromToken,
  type SessionUser,
} from "@/lib/auth/session";

function bearerToken(request?: Request): string | null {
  if (!request) return null;
  const header = request.headers.get("authorization");
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() || null;
}

/**
 * Accepts either `cc_session` cookie (web) or `Authorization: Bearer <token>` (mobile).
 */
export async function requireApiUser(request?: Request): Promise<
  | { user: SessionUser; error: null }
  | { user: null; error: NextResponse }
> {
  const token = bearerToken(request);
  const user = token
    ? await getUserFromToken(token)
    : await getSessionUser();

  if (!user) {
    return {
      user: null,
      error: NextResponse.json(
        { title: "Unauthorized", status: 401 },
        { status: 401 },
      ),
    };
  }
  return { user, error: null };
}

export function jsonError(title: string, status: number, detail?: string) {
  return NextResponse.json({ title, detail, status }, { status });
}

export function publicUser(user: SessionUser) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    locale: user.locale,
    theme: user.theme,
    plan: user.plan,
  };
}
