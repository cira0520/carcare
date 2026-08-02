/** Client-safe document-type enums. */

export const DOCUMENT_TYPES = [
  "receipt_pdf",
  "receipt_image",
  "service_book",
  "registration",
  "technical_inspection",
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number];
