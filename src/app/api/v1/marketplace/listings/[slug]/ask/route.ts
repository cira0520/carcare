import { NextResponse } from "next/server";
import { jsonError } from "@/lib/api/auth";
import { getListingBySlug } from "@/features/marketplace/service";
import { answerBuyerQuestion } from "@/features/marketplace/ai";
import { listFaultsForVehicle } from "@/features/faults/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { getUserPlanRow } from "@/features/billing/entitlements";
import { requireApiUser } from "@/lib/api/auth";

type Ctx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, context: Ctx) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const { entitlements } = await getUserPlanRow(user.id);
  if (!entitlements.marketplaceAi) {
    return jsonError("Buyer AI requires Premium", 402);
  }

  const { slug } = await context.params;
  const detail = await getListingBySlug(slug);
  if (!detail || detail.listing.status === "draft") {
    return jsonError("Listing not found", 404);
  }

  const body = (await request.json()) as { question?: string; locale?: string };
  const question = String(body.question || "").trim();
  if (!question || question.length > 1000) {
    return jsonError("Invalid question", 400);
  }

  const [services, faults] = await Promise.all([
    listServicesForVehicle(
      detail.listing.sellerUserId,
      detail.listing.vehicleId,
    ),
    listFaultsForVehicle(detail.listing.sellerUserId, detail.listing.vehicleId),
  ]);

  const answer = await answerBuyerQuestion({
    question,
    locale: body.locale || user.locale || "en",
    listing: {
      title: detail.listing.title,
      make: detail.listing.make,
      model: detail.listing.model,
      year: detail.listing.year,
      engine: detail.listing.engine,
      mileageKm: detail.listing.mileageKm,
      priceAmount: String(detail.listing.priceAmount),
      currency: detail.listing.currency,
      vehicleScore: detail.listing.vehicleScore,
      verifiedBadge: detail.listing.verifiedBadge,
    },
    scoreReasons: detail.score?.reasonsJson ?? [],
    serviceSummary: services
      .slice(0, 12)
      .map(
        (s) =>
          `${String(s.servedAt).slice(0, 10)} | ${s.title} | km=${s.odometerKm ?? "?"}`,
      )
      .join("\n"),
    dtcSummary: faults
      .filter((f) => f.status === "active")
      .map((f) => `${f.kind}:${f.code || "-"} ${f.title}`)
      .join("; "),
    knownIssues: detail.profile?.knownIssuesSummary || undefined,
  });

  return NextResponse.json({ data: { answer } });
}
