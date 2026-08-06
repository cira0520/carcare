import { NextResponse } from "next/server";
import { z } from "zod";
import { adminApiVerify2fa } from "@/features/admin/auth/mobile-api";
import { getAdminSessionUserFromToken } from "@/features/admin/auth/session";
import { publicAdmin } from "@/lib/api/admin-auth";
import { jsonError } from "@/lib/api/auth";
import { clientIpFromHeaders } from "@/lib/security/rate-limit";

const verifySchema = z.object({
  pending2faTicket: z.string().min(1),
  code: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("validation_failed", 400, "Invalid verification payload");
    }

    const meta = {
      ip: clientIpFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    };

    const result = await adminApiVerify2fa(
      parsed.data.pending2faTicket,
      parsed.data.code,
      meta,
    );

    if (!result.ok) {
      const status =
        result.error === "rate_limited"
          ? 429
          : result.error === "invalid_2fa"
            ? 401
            : result.error === "session_expired"
              ? 401
              : 400;
      return jsonError(result.error, status, "Two-factor verification failed");
    }

    const admin = await getAdminSessionUserFromToken(result.token);
    if (!admin) {
      return jsonError("server_error", 500, "Session could not be created");
    }

    return NextResponse.json({
      data: {
        token: result.token,
        admin: publicAdmin(admin),
      },
    });
  } catch {
    return jsonError("server_error", 500, "Server error");
  }
}
