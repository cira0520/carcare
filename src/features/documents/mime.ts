import type { DocumentType } from "@/lib/db/schema/vehicle-documents";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const PDF_TYPE = "application/pdf";

export function allowedMimesForType(type: DocumentType): Set<string> {
  if (type === "receipt_pdf") return new Set([PDF_TYPE]);
  if (type === "receipt_image") return IMAGE_TYPES;
  return new Set([...IMAGE_TYPES, PDF_TYPE]);
}

export { IMAGE_TYPES, PDF_TYPE };
