import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { getListingBySlug } from "@/features/marketplace/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listFaultsForVehicle } from "@/features/faults/service";

type Ctx = { params: Promise<{ slug: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { slug } = await context.params;
  const data = await getListingBySlug(slug);
  if (!data || data.listing.status === "draft") {
    return jsonError("Listing not found", 404);
  }

  // Public timeline uses seller-owned vehicle; load via seller id
  const sellerId = data.listing.sellerUserId;
  const [services, faults] = await Promise.all([
    listServicesForVehicle(sellerId, data.listing.vehicleId),
    listFaultsForVehicle(sellerId, data.listing.vehicleId),
  ]);

  return NextResponse.json({
    data: {
      ...data,
      services: services.slice(0, 40).map((s) => ({
        servedAt: s.servedAt,
        type: s.type,
        title: s.title,
        odometerKm: s.odometerKm,
        verificationStatus: s.verificationStatus,
      })),
      faults: faults
        .filter((f) => f.status === "active")
        .map((f) => ({
          kind: f.kind,
          code: f.code,
          title: f.title,
          severity: f.severity,
        })),
    },
  });
}
