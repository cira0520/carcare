import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { verifyPassword } from "@/lib/auth/password";
import { createSessionToken } from "@/lib/auth/session";
import { loginSchema } from "@/lib/auth/validators";
import { jsonError, publicUser } from "@/lib/api/auth";
import { getUserFromToken } from "@/lib/auth/session";
import { clientIpFromHeaders, rateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    const limited = rateLimit(`api:login:${ip}`, 20, 15 * 60_000);
    if (!limited.ok) {
      return jsonError("Too many requests", 429, "rate_limited");
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.message);
    }

    const db = await getDb();
    const rows = await db
      .select({
        id: users.id,
        email: users.email,
        passwordHash: users.passwordHash,
        locale: users.locale,
        theme: users.theme,
        name: users.name,
        plan: users.plan,
        status: users.status,
        deletedAt: users.deletedAt,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      })
      .from(users)
      .where(eq(users.email, parsed.data.email.trim().toLowerCase()))
      .limit(1);
    const user = rows[0];
    if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
      return jsonError("Invalid credentials", 401, "invalid_credentials");
    }
    if (user.deletedAt || user.status !== "active") {
      return jsonError("Invalid credentials", 401, "invalid_credentials");
    }

    const token = await createSessionToken(user.id);
    const sessionUser = await getUserFromToken(token);
    return NextResponse.json({
      data: {
        token,
        user: sessionUser ? publicUser(sessionUser) : null,
      },
    });
  } catch {
    return jsonError("Server error", 500);
  }
}
