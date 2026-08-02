import { randomBytes } from "crypto";
import QRCode from "qrcode";

export function createPassportToken() {
  return randomBytes(18).toString("base64url");
}

export function passportPublicPath(token: string, locale: string) {
  return `/${locale}/p/${token}`;
}

export function passportPublicUrl(token: string, locale: string) {
  const base =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";
  return `${base}${passportPublicPath(token, locale)}`;
}

export async function generatePassportQrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 280,
    color: {
      dark: "#0c1016",
      light: "#ffffff",
    },
  });
}

export function maskVin(vin: string | null | undefined): string | null {
  if (!vin?.trim()) return null;
  const value = vin.trim().toUpperCase();
  if (value.length <= 6) return value;
  return `${"•".repeat(Math.max(0, value.length - 6))}${value.slice(-6)}`;
}
