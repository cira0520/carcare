import { NextResponse } from "next/server";
import { z } from "zod";
import { adminApiLogin } from "@/features/admin/auth/mobile-api";
import { getAdminSessionUserFromToken } from "@/features/admin/auth/session";
import { publicAdmin } from "@/lib/api/admin-auth";
import { jsonError } from "@/lib/api/auth";
import { clientIpFromHeaders } from "@/lib/security/rate-limit";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError("validation_failed", 400, "Invalid email or password");
    }

    const meta = {
      ip: clientIpFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    };

    const result = await adminApiLogin(
      parsed.data.email,
      parsed.data.password,
      meta,
    );

    if (!result.ok) {
      if (result.needs2fa && result.pending2faTicket) {
        return NextResponse.json({
          data: {
            needs2fa: true,
            pending2faTicket: result.pending2faTicket,
          },
        });
      }
      const status =
        result.error === "rate_limited"
          ? 429
          : result.error === "invalid_credentials"
            ? 401
            : 400;
      const message =
        result.error === "rate_limited"
          ? "Too many attempts. Wait a few minutes and try again."
          : result.error === "invalid_credentials"
            ? "Wrong email or password. Use a platform admin account — not a driver/workshop login."
            : "Admin login failed";
      return jsonError(result.error, status, message);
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
