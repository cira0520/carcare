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

export type ApiErrorBody = {
  /** Machine-readable code (stable for clients). */
  error: string;
  /** HTTP status echoed in body. */
  status: number;
  /** Human-readable message. */
  message: string;
  /** Optional extra detail / validation info. */
  detail?: string;
  /** @deprecated use `message` — kept for older clients */
  title?: string;
  /** @deprecated use `error` */
  code?: string;
};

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
      error: jsonError("unauthorized", 401, "Unauthorized"),
    };
  }
  return { user, error: null };
}

/**
 * Unified API error envelope:
 * `{ error, status, message, detail?, title?, code? }`
 *
 * Prefer `error` (code) + `message` (human). `title`/`code` aliases kept briefly.
 */
export function jsonError(
  errorOrTitle: string,
  status: number,
  detailOrMessage?: string,
) {
  // Convention: first arg is machine code when snake_case / short; otherwise treat as message.
  const looksLikeCode =
    /^[a-z][a-z0-9_]*$/.test(errorOrTitle) && !errorOrTitle.includes(" ");
  const error = looksLikeCode
    ? errorOrTitle
    : status === 401
      ? "unauthorized"
      : status === 403
        ? "forbidden"
        : status === 404
          ? "not_found"
          : status === 429
            ? "rate_limited"
            : status === 402
              ? "payment_required"
              : status >= 500
                ? "server_error"
                : "bad_request";
  const message = looksLikeCode
    ? detailOrMessage || errorOrTitle
    : errorOrTitle;
  const detail = looksLikeCode ? undefined : detailOrMessage;

  const body: ApiErrorBody = {
    error,
    status,
    message,
    detail,
    title: message,
    code: error,
  };
  return NextResponse.json(body, { status });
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
