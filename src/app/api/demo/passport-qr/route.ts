import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { routing } from "@/i18n/routing";
import {
  DEMO_PASSPORT_TOKEN_BMW,
  getDemoPublicPassport,
  isDemoPassportToken,
} from "@/features/passport/demoPassport";
import { passportPublicUrl } from "@/features/passport/token";

function resolveLocale(value: string | null): string {
  if (value && routing.locales.includes(value as (typeof routing.locales)[number])) {
    return value;
  }
  return routing.defaultLocale;
}

export async function GET(request: NextRequest) {
  const locale = resolveLocale(request.nextUrl.searchParams.get("locale"));
  const token = request.nextUrl.searchParams.get("token") || DEMO_PASSPORT_TOKEN_BMW;

  if (!isDemoPassportToken(token) || !getDemoPublicPassport(token)) {
    return NextResponse.json({ error: "invalid_token" }, { status: 404 });
  }

  const url = passportPublicUrl(token, locale);
  const png = await QRCode.toBuffer(url, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 280,
    color: {
      dark: "#0c1016",
      light: "#ffffff",
    },
  });

  return new NextResponse(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
