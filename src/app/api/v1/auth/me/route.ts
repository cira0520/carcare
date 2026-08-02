import { NextResponse } from "next/server";
import { publicUser, requireApiUser } from "@/lib/api/auth";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  return NextResponse.json({ data: publicUser(user) });
}
