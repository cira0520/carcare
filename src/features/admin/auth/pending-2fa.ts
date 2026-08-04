import { createHmac, randomBytes, timingSafeEqual } from "crypto";

/**
 * Short-lived HMAC ticket for the step between password and TOTP.
 * Storing the raw admin UUID in the cookie would let a leaked value be
 * replayed and reveals which account is mid-login.
 */

const TTL_MS = 10 * 60 * 1000;

function secret(): string {
  const value =
    process.env.ADMIN_2FA_TICKET_SECRET?.trim() ||
    process.env.AUTH_SECRET?.trim() ||
    process.env.CRON_SECRET?.trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "ADMIN_2FA_TICKET_SECRET (or AUTH_SECRET) must be set in production",
    );
  }
  return "dev-only-2fa-ticket-secret";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createPending2faTicket(adminId: string): string {
  const payload = `${adminId}.${Date.now() + TTL_MS}.${randomBytes(8).toString("base64url")}`;
  return `${payload}.${sign(payload)}`;
}

/** Returns the admin id when the ticket is authentic and unexpired. */
export function readPending2faTicket(ticket: string | undefined): string | null {
  if (!ticket) return null;

  const lastDot = ticket.lastIndexOf(".");
  if (lastDot <= 0) return null;

  const payload = ticket.slice(0, lastDot);
  const providedSignature = ticket.slice(lastDot + 1);
  const expected = sign(payload);

  const provided = Buffer.from(providedSignature);
  const expectedBuffer = Buffer.from(expected);
  if (
    provided.length !== expectedBuffer.length ||
    !timingSafeEqual(provided, expectedBuffer)
  ) {
    return null;
  }

  const [adminId, expiresAt] = payload.split(".");
  if (!adminId || !expiresAt) return null;
  if (Number(expiresAt) < Date.now()) return null;

  return adminId;
}
