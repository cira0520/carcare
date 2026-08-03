import { NextResponse } from "next/server";

/**
 * API v1 root — lists available endpoints.
 */
export async function GET() {
  return NextResponse.json({
    name: "CarCare Digital API",
    version: "v1",
    status: "ok",
    errorEnvelope: {
      error: "machine_code",
      status: 400,
      message: "Human readable",
      detail: "optional",
    },
    endpoints: [
      "GET /api/health",
      "GET /api/v1",
      "POST /api/v1/auth/login",
      "POST /api/v1/auth/register",
      "POST /api/v1/auth/logout",
      "GET /api/v1/auth/me",
      "GET /api/v1/vehicles",
      "POST /api/v1/vehicles",
      "GET /api/v1/vehicles/:id",
      "PATCH /api/v1/vehicles/:id",
      "DELETE /api/v1/vehicles/:id",
      "GET /api/v1/vehicles/:id/services",
      "POST /api/v1/vehicles/:id/services",
      "GET|POST /api/v1/vehicles/:id/passport",
      "GET|POST /api/v1/vehicles/:id/advisor",
      "POST /api/v1/receipts/scan",
      "GET /api/v1/marketplace/listings",
      "POST /api/v1/marketplace/listings",
      "GET /api/v1/marketplace/listings/:slug",
      "POST /api/v1/marketplace/listings/:slug/ask",
      "GET|POST /api/v1/marketplace/listings/:slug/messages",
      "PATCH /api/v1/marketplace/listings/by-id/:id",
      "GET /api/v1/marketplace/eligibility",
      "GET /api/v1/marketplace/messages",
      "POST /api/v1/marketplace/favorites",
      "GET|POST /api/v1/marketplace/dealer",
    ],
  });
}
