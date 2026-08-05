import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiUser, jsonError } from "@/lib/api/auth";
import { rateLimit, clientIpFromHeaders } from "@/lib/security/rate-limit";
import { decodeVin } from "@/features/vin/service";

const bodySchema = z.object({
  vin: z.string().min(1).max(32),
});

/**
 * POST /api/v1/vehicles/vin/decode
 * Auth required. Rate-limited per user + IP.
 */
export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const ip = clientIpFromHeaders(request.headers);
  const userLimit = rateLimit(`vin:decode:user:${user.id}`, 30, 15 * 60_000);
  if (!userLimit.ok) {
    return jsonError("rate_limited", 429, "Too many VIN lookups. Try again later.");
  }
  const ipLimit = rateLimit(`vin:decode:ip:${ip}`, 60, 15 * 60_000);
  if (!ipLimit.ok) {
    return jsonError("rate_limited", 429, "Too many VIN lookups. Try again later.");
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return jsonError("validation", 400, "Invalid JSON body");
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return jsonError("validation", 400, "VIN is required");
  }

  try {
    const result = await decodeVin(parsed.data.vin, {
      userId: user.id,
      ip,
    });

    if (!result.ok) {
      const status =
        result.error === "invalid_vin"
          ? 400
          : result.error === "timeout"
            ? 504
            : result.error === "rate_limited"
              ? 429
              : result.error === "not_found"
                ? 404
                : 502;
      return NextResponse.json(
        {
          error: result.error,
          message: result.message,
          provider: result.provider,
          durationMs: result.durationMs,
        },
        { status },
      );
    }

    return NextResponse.json({
      data: {
        provider: result.provider,
        durationMs: result.durationMs,
        vehicle: result.data,
      },
    });
  } catch (err) {
    console.error("[vin:decode]", err);
    return jsonError("server", 500, "VIN decode failed");
  }
}
