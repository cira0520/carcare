import { NextResponse } from "next/server";
import { resolvePublicPriceCatalog } from "@/features/billing/public-prices";

/** Public plan prices from admin catalog (monthly + yearly with discount). */
export async function GET() {
  try {
    const data = await resolvePublicPriceCatalog();
    return NextResponse.json(
      { data },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
        },
      },
    );
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
