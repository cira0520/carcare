import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import {
  askAdvisor,
  getAdvisorPanelData,
} from "@/features/advisor/service";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await context.params;
  const data = await getAdvisorPanelData(user.id, id);
  if (!data) return jsonError("Vehicle not found", 404);
  return NextResponse.json({ data });
}

export async function POST(request: Request, context: RouteContext) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await context.params;

  try {
    const body = (await request.json()) as {
      question?: string;
      locale?: string;
    };
    const result = await askAdvisor(
      user.id,
      id,
      String(body.question || ""),
      body.locale || user.locale || "en",
    );
    if (!result.ok) {
      const status =
        result.error === "limit" || result.error === "rate_limited"
          ? 429
          : result.error === "vehicle_not_found"
            ? 404
            : result.error === "validation"
              ? 400
              : 500;
      return jsonError(result.error, status, result.error);
    }
    return NextResponse.json({ data: result });
  } catch {
    return jsonError("Server error", 500);
  }
}
