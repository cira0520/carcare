import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import { toggleFavorite } from "@/features/marketplace/service";

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const body = (await request.json()) as { listingId?: string };
  if (!body.listingId) return jsonError("listingId required", 400);
  const data = await toggleFavorite(user.id, body.listingId);
  return NextResponse.json({ data });
}
