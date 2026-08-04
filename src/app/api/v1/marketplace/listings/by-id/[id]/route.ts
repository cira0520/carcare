import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import { updateListingStatus } from "@/features/marketplace/service";
import { LISTING_STATUSES, type ListingStatus } from "@/lib/db/schema/marketplace";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { id } = await ctx.params;
  try {
    const body = (await request.json()) as { status?: string };
    const status = String(body.status || "");
    if (!(LISTING_STATUSES as readonly string[]).includes(status)) {
      return jsonError("validation_failed", 400, "Invalid status");
    }
    const listing = await updateListingStatus(
      user.id,
      id,
      status as ListingStatus,
    );
    return NextResponse.json({ data: listing });
  } catch (err) {
    const message = err instanceof Error ? err.message : "server_error";
    if (message === "LISTING_NOT_FOUND") {
      return jsonError("not_found", 404, "Listing not found");
    }
    return jsonError("server_error", 500, "Failed to update listing");
  }
}
