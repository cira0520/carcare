import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/password";
import { createSessionToken, getUserFromToken } from "@/lib/auth/session";
import { registerSchema } from "@/lib/auth/validators";
import { jsonError, publicUser } from "@/lib/api/auth";
import { clientIpFromHeaders, rateLimit } from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  try {
    const ip = clientIpFromHeaders(request.headers);
    const limited = rateLimit(`api:register:${ip}`, 8, 15 * 60_000);
    if (!limited.ok) {
      return jsonError("Too many requests", 429, "rate_limited");
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("Validation failed", 400, parsed.error.message);
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = await getDb();
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (existing[0]) {
      return jsonError("Email taken", 409, "email_taken");
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const inserted = await db
      .insert(users)
      .values({
        email,
        passwordHash,
        name: parsed.data.name?.trim() || null,
        locale: parsed.data.locale,
        plan: "free",
      })
      .returning();
    const user = inserted[0];
    if (!user) return jsonError("Server error", 500);

    const token = await createSessionToken(user.id);
    const sessionUser = await getUserFromToken(token);
    return NextResponse.json(
      {
        data: {
          token,
          user: sessionUser ? publicUser(sessionUser) : null,
        },
      },
      { status: 201 },
    );
  } catch {
    return jsonError("Server error", 500);
  }
}
