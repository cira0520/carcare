import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import { findListingBySlug } from "@/features/marketplace/service";
import {
  listListingMessages,
  sendListingMessage,
} from "@/features/marketplace/messages";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { slug } = await ctx.params;
  const listing = await findListingBySlug(slug);
  if (!listing) return jsonError("not_found", 404, "Listing not found");

  try {
    const data = await listListingMessages(listing.id, user.id);
    return NextResponse.json({ data });
  } catch (err) {
    const message = err instanceof Error ? err.message : "server_error";
    if (message === "MESSAGE_FORBIDDEN") {
      return jsonError("forbidden", 403, "Not allowed to read messages");
    }
    return jsonError("server_error", 500, "Failed to load messages");
  }
}

export async function POST(request: Request, ctx: Ctx) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const { slug } = await ctx.params;
  const listing = await findListingBySlug(slug);
  if (!listing) return jsonError("not_found", 404, "Listing not found");

  try {
    const body = (await request.json()) as { body?: string; toUserId?: string };
    const toUserId =
      body.toUserId ||
      (user.id === listing.sellerUserId ? undefined : listing.sellerUserId);

    if (!toUserId) {
      return jsonError(
        "to_user_required",
        400,
        "Seller replies need toUserId (buyer id)",
      );
    }

    const message = await sendListingMessage({
      listingId: listing.id,
      fromUserId: user.id,
      toUserId,
      body: String(body.body || ""),
    });
    return NextResponse.json({ data: message }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "server_error";
    if (message === "MESSAGE_INVALID") {
      return jsonError("validation_failed", 400, "Invalid message body");
    }
    if (message === "MESSAGE_SELF" || message === "MESSAGE_FORBIDDEN") {
      return jsonError("forbidden", 403, "Cannot send this message");
    }
    if (message === "LISTING_NOT_OPEN") {
      return jsonError("listing_closed", 409, "Listing is not open for messages");
    }
    return jsonError("server_error", 500, "Failed to send message");
  }
}
