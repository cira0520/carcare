import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import { createDealerAccount, getDealerForUser } from "@/features/marketplace/dealer";

export async function GET(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const dealer = await getDealerForUser(user.id);
  return NextResponse.json({ data: dealer });
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  try {
    const body = (await request.json()) as {
      companyName?: string;
      city?: string;
      country?: string;
      phone?: string;
      taxId?: string;
    };
    if (!body.companyName?.trim()) {
      return jsonError("companyName required", 400);
    }
    const dealer = await createDealerAccount(user.id, {
      companyName: body.companyName.trim(),
      city: body.city,
      country: body.country,
      phone: body.phone,
      taxId: body.taxId,
    });
    return NextResponse.json({ data: dealer }, { status: 201 });
  } catch (err) {
    console.error(err);
    return jsonError("Failed to create dealer account", 500);
  }
}
