import { createHash, randomBytes } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db/client";
import { sessions, users, type User } from "@/lib/db/schema";
import {
  SESSION_COOKIE,
  SESSION_DAYS,
  SESSION_IDLE_MS,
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
    theme: "dark",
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
  const now = new Date();
  const db = await getDb();
  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
    lastSeenAt: now,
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
      sessionId: sessions.id,
      lastSeenAt: sessions.lastSeenAt,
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

  // Idle logout: no activity within SESSION_IDLE_MS → revoke session.
  const lastSeen = row.lastSeenAt ? new Date(row.lastSeenAt).getTime() : 0;
  if (!lastSeen || now.getTime() - lastSeen > SESSION_IDLE_MS) {
    await db.delete(sessions).where(eq(sessions.id, row.sessionId));
    return null;
  }

  // Rolling activity touch (throttle writes to ~1/min).
  if (now.getTime() - lastSeen > 60_000) {
    try {
      await db
        .update(sessions)
        .set({ lastSeenAt: now })
        .where(eq(sessions.id, row.sessionId));
      await db
        .update(users)
        .set({ lastActiveAt: now, updatedAt: now })
        .where(eq(users.id, row.id));
    } catch {
      // last_seen_at / last_active_at may be missing on very old DBs — ignore.
      try {
        await db
          .update(sessions)
          .set({ lastSeenAt: now })
          .where(eq(sessions.id, row.sessionId));
      } catch {
        /* ignore */
      }
    }
  }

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
