"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  createVehicleDocument,
  deleteVehicleDocument,
} from "./service";
import { saveVehicleDocumentFile } from "./storage";
import { documentInputSchema } from "./validators";
import type { DocumentType } from "@/lib/db/schema/vehicle-documents";
import { assertCanUploadDocument } from "@/features/billing/entitlements";

export type DocumentActionState = {
  ok: boolean;
  error?: string;
};

function rethrowRedirect(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "digest" in error &&
    String((error as { digest?: string }).digest).startsWith("NEXT_REDIRECT")
  ) {
    throw error;
  }
}

export async function uploadDocumentAction(
  _prev: DocumentActionState,
  formData: FormData,
): Promise<DocumentActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (!vehicleId) return { ok: false, error: "validation" };

  const parsed = documentInputSchema.safeParse({
    type: formData.get("type"),
    title: formData.get("title") || "",
  });
  if (!parsed.success) return { ok: false, error: "validation" };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size <= 0) {
    return { ok: false, error: "file_required" };
  }

  try {
    const saved = await saveVehicleDocumentFile(
      file,
      parsed.data.type as DocumentType,
    );
    await assertCanUploadDocument(user.id, saved.sizeBytes ?? file.size);
    const doc = await createVehicleDocument(
      user.id,
      vehicleId,
      parsed.data,
      saved,
    );
    redirect(`/${locale}/app/vehicles/${vehicleId}/documents/${doc.id}`);
  } catch (error) {
    rethrowRedirect(error);
    const message = error instanceof Error ? error.message : "server";
    if (
      [
        "INVALID_FILE_TYPE",
        "IMAGE_TOO_LARGE",
        "PDF_TOO_LARGE",
        "VEHICLE_NOT_FOUND",
        "PLAN_LIMIT_STORAGE",
      ].includes(message)
    ) {
      return { ok: false, error: message.toLowerCase() };
    }
    return { ok: false, error: "server" };
  }
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  if (!user) redirect(`/${locale}/login`);

  const documentId = String(formData.get("documentId") || "");
  const result = documentId
    ? await deleteVehicleDocument(user.id, documentId)
    : null;

  const vehicleId =
    result?.vehicleId || String(formData.get("vehicleId") || "");
  redirect(`/${locale}/app/vehicles/${vehicleId}`);
}
