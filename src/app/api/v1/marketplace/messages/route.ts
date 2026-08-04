import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import {
  countUnreadMessages,
  listInboxForUser,
} from "@/features/marketplace/messages";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  try {
    const [messages, unread] = await Promise.all([
      listInboxForUser(user.id),
      countUnreadMessages(user.id),
    ]);
    return NextResponse.json({ data: { messages, unread } });
  } catch {
    return jsonError("server_error", 500, "Failed to load inbox");
  }
}
