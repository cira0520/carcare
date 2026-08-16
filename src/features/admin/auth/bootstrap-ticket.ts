import { createHash, randomBytes } from "crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformAdminBootstrapTickets } from "@/lib/db/schema/admin";

/** Very short TTL — enough for WebView POST exchange, not for browsing. */
export const ADMIN_BOOTSTRAP_TICKET_TTL_MS = 60_000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Create a single-use bootstrap ticket for exchanging a mobile admin session
 * into an HttpOnly cookie without putting the long-lived token in a URL.
 * Persists only the SHA-256 hash.
 */
export async function createAdminBootstrapTicket(input: {
  adminId: string;
  locale?: string;
}): Promise<{ ticket: string; expiresAt: Date }> {
  const ticket = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ADMIN_BOOTSTRAP_TICKET_TTL_MS);
  const db = await getDb();
  await db.insert(platformAdminBootstrapTickets).values({
    adminId: input.adminId,
    tokenHash: hashToken(ticket),
    locale: input.locale || "en",
    expiresAt,
  });
  return { ticket, expiresAt };
}

export type ConsumedBootstrapTicket = {
  adminId: string;
  locale: string;
};

/**
 * Atomically consume a bootstrap ticket (single-use).
 * Returns null when invalid, expired, or already used.
 */
export async function consumeAdminBootstrapTicket(
  ticket: string | null | undefined,
): Promise<ConsumedBootstrapTicket | null> {
  if (!ticket?.trim()) return null;
  const tokenHash = hashToken(ticket.trim());
  const db = await getDb();
  const now = new Date();

  const rows = await db
    .update(platformAdminBootstrapTickets)
    .set({ usedAt: now })
    .where(
      and(
        eq(platformAdminBootstrapTickets.tokenHash, tokenHash),
        isNull(platformAdminBootstrapTickets.usedAt),
        gt(platformAdminBootstrapTickets.expiresAt, now),
      ),
    )
    .returning({
      adminId: platformAdminBootstrapTickets.adminId,
      locale: platformAdminBootstrapTickets.locale,
    });

  const row = rows[0];
  if (!row) return null;
  return { adminId: row.adminId, locale: row.locale };
}
