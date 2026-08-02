import { getSessionUser } from "@/lib/auth/session";
import { buildVehicleReportPdf } from "@/features/billing/report-pdf";

type RouteParams = {
  params: Promise<{ locale: string; id: string }>;
};

export async function GET(_request: Request, { params }: RouteParams) {
  const { locale, id } = await params;
  const user = await getSessionUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const { bytes, fileName } = await buildVehicleReportPdf(user.id, id);
    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "server";
    if (message === "PLAN_LIMIT_PDF") {
      return Response.redirect(
        new URL(`/${locale}/app/billing?error=plan_limit_pdf`, process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
        303,
      );
    }
    if (message === "VEHICLE_NOT_FOUND") {
      return new Response("Not found", { status: 404 });
    }
    console.error("PDF report failed", error);
    return new Response("Server error", { status: 500 });
  }
}
