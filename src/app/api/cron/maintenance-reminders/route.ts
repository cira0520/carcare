import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { processReminderEmails } from "@/features/maintenance/service";

function authorized(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

async function handle(request: Request) {
  if (!authorized(request)) {
    return jsonError("unauthorized", 401, "Unauthorized");
  }

  const result = await processReminderEmails();
  return NextResponse.json({ ok: true, ...result });
}

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}
