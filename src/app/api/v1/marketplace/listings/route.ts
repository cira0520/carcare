import {
  createListingFromVehicle,
  listSellerListings,
  searchListings,
} from "@/features/marketplace/service";
import { isListingTrustTier } from "@/features/marketplace/tiers";
import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mine = url.searchParams.get("mine") === "1";

  if (mine) {
    const { user, error } = await requireApiUser(request);
    if (error) return error;
    const data = await listSellerListings(user.id);
    return NextResponse.json({ data });
  }

  const tierRaw = url.searchParams.get("tier");
  const data = await searchListings({
    make: url.searchParams.get("make") || undefined,
    model: url.searchParams.get("model") || undefined,
    yearMin: num(url.searchParams.get("yearMin")),
    yearMax: num(url.searchParams.get("yearMax")),
    fuel: url.searchParams.get("fuel") || undefined,
    transmission: url.searchParams.get("transmission") || undefined,
    mileageMax: num(url.searchParams.get("mileageMax")),
    priceMin: num(url.searchParams.get("priceMin")),
    priceMax: num(url.searchParams.get("priceMax")),
    trustTier: isListingTrustTier(tierRaw) ? tierRaw : undefined,
    verifiedOnly: url.searchParams.get("verified") === "1",
    scoreMin: num(url.searchParams.get("scoreMin")),
    q: url.searchParams.get("q") || undefined,
    limit: num(url.searchParams.get("limit")) ?? 24,
    offset: num(url.searchParams.get("offset")) ?? 0,
  });
  return NextResponse.json({ data });
}

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = (await request.json()) as {
      vehicleId?: string;
      priceAmount?: string | number;
      currency?: string;
      locationCity?: string;
      locationCountry?: string;
      description?: string;
      photoUrls?: string[];
      publish?: boolean;
      trustTier?: string;
      diagnosticsCaptured?: boolean;
      ownersCount?: number;
      accidentReported?: boolean;
      locale?: string;
      dealerId?: string;
    };

    if (!body.vehicleId || body.priceAmount == null) {
      return jsonError("vehicleId and priceAmount are required", 400);
    }

    const result = await createListingFromVehicle(
      user.id,
      user.name || user.email,
      {
        vehicleId: body.vehicleId,
        priceAmount: body.priceAmount,
        currency: body.currency,
        locationCity: body.locationCity,
        locationCountry: body.locationCountry,
        description: body.description,
        photoUrls: body.photoUrls,
        publish: Boolean(body.publish),
        trustTier: body.trustTier,
        diagnosticsCaptured: Boolean(body.diagnosticsCaptured),
        ownersCount: body.ownersCount,
        accidentReported: body.accidentReported,
        locale: body.locale || user.locale || "en",
        dealerId: body.dealerId,
      },
    );

    return NextResponse.json({ data: result }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "server_error";
    if (message === "VEHICLE_NOT_FOUND") return jsonError("Vehicle not found", 404);
    if (message === "DEALER_FORBIDDEN") {
      return jsonError("Dealer access denied", 403);
    }
    if (message === "PLAN_LIMIT_LISTINGS") {
      return jsonError("Listing limit reached for your plan", 402);
    }
    if (message === "PLAN_TIER_LOCKED") {
      return jsonError("Trust tier not available on your plan", 402);
    }
    if (message === "TIER_REQUIREMENTS") {
      const missing =
        err && typeof err === "object" && "missing" in err
          ? (err as { missing: string[] }).missing
          : [];
      return NextResponse.json(
        {
          error: "tier_requirements",
          status: 422,
          message: "Listing does not meet trust tier requirements",
          detail: missing.join("; "),
          missing,
          title: "Listing does not meet trust tier requirements",
          code: "tier_requirements",
        },
        { status: 422 },
      );
    }
    console.error("create listing failed", err);
    return jsonError("Failed to create listing", 500);
  }
}

function num(v: string | null): number | undefined {
  if (v == null || v === "") return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}
