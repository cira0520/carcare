import { createHash, randomBytes } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db/client";
import { sessions, users, type User } from "@/lib/db/schema";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  sessionCookieOptions,
} from "./cookies";
import { effectiveUserPlan } from "@/features/billing/plan-membership";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function sessionExpiryDate() {
  return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

export type SessionUser = Pick<
  User,
  "id" | "email" | "name" | "locale" | "theme" | "plan" | "createdAt" | "updatedAt"
> & {
  planExpiresAt?: Date | null;
};

function toSessionUser(row: {
  id: string;
  email: string;
  name: string | null;
  locale: string;
  theme: string | null;
  plan: string | null;
  planExpiresAt?: Date | null;
  planSource?: string | null;
  createdAt: Date;
  updatedAt: Date;
}): SessionUser {
  const plan = effectiveUserPlan({
    plan: row.plan,
    planExpiresAt: row.planExpiresAt ?? null,
    planSource: row.planSource ?? null,
  });
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    locale: row.locale,
    theme: row.theme === "dark" ? "dark" : "light",
    plan,
    planExpiresAt:
      plan !== "free" && row.planSource === "manual"
        ? (row.planExpiresAt ?? null)
        : null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/** Create a session token without setting cookies (for mobile Bearer auth). */
export async function createSessionToken(userId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = sessionExpiryDate();
  const db = await getDb();
  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
  });
  return token;
}

export async function createSession(userId: string): Promise<string> {
  const token = await createSessionToken(userId);
  const cookieStore = await cookies();
  cookieStore.set(
    SESSION_COOKIE,
    token,
    sessionCookieOptions(SESSION_DAYS * 24 * 60 * 60),
  );
  return token;
}

export async function destroySessionToken(token: string): Promise<void> {
  const db = await getDb();
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    await destroySessionToken(token);
  }

  cookieStore.delete(SESSION_COOKIE);
}

export async function getUserFromToken(
  token: string,
): Promise<SessionUser | null> {
  const db = await getDb();
  const tokenHash = hashToken(token);
  const now = new Date();

  const rows = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      locale: users.locale,
      theme: users.theme,
      plan: users.plan,
      planExpiresAt: users.planExpiresAt,
      planSource: users.planSource,
      status: users.status,
      deletedAt: users.deletedAt,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      expiresAt: sessions.expiresAt,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        gt(sessions.expiresAt, now),
        isNull(users.deletedAt),
        eq(users.status, "active"),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row) return null;
  return toSessionUser(row);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const user = await getUserFromToken(token);
  if (!user) {
    cookieStore.delete(SESSION_COOKIE);
    return null;
  }
  return user;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
