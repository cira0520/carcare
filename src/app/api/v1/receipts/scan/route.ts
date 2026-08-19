/**
 * Receipt scan stub for mobile.
 * Accepts an image upload metadata and returns a draft service payload.
 * OCR / vision integration can plug in here later (OpenAI Vision, Google Vision).
 */
import { NextResponse } from "next/server";
import { jsonError, requireApiUser } from "@/lib/api/auth";
import {
  clientIpFromHeaders,
  rateLimit,
} from "@/lib/security/rate-limit";

export async function POST(request: Request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const ip = clientIpFromHeaders(request.headers);
  const rl = rateLimit(`receipt:scan:${user.id}:${ip}`, 10, 60_000);
  if (!rl.ok) {
    return jsonError("Too many scan requests", 429, "rate_limited");
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let filename = "receipt.jpg";
    let notesHint = "";

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("image") as File | string | null;
      if (file && typeof file !== "string" && "name" in file) {
        filename = file.name || filename;
      }
      const notes = form.get("notes");
      notesHint = typeof notes === "string" ? notes : "";
    } else {
      const body = (await request.json().catch(() => ({}))) as {
        filename?: string;
        notes?: string;
      };
      filename = body.filename || filename;
      notesHint = body.notes || "";
    }

    const today = new Date().toISOString().slice(0, 10);

    return NextResponse.json({
      data: {
        draft: {
          type: "repairs",
          servedAt: today,
          odometerKm: 0,
          workshop: "",
          costTotal: null,
          currency: "EUR",
          notes:
            notesHint ||
            `Scanned receipt: ${filename}. Review and complete fields before saving.`,
          verificationStatus: "owner",
          parts: [],
        },
        ocr: {
          provider: "stub",
          confidence: 0,
          rawText: null,
        },
      },
    });
  } catch {
    return jsonError("Server error", 500);
  }
}
