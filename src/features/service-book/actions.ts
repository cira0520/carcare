"use server";

import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import {
  createServiceRecord,
  deleteServiceRecord,
  setServiceVerification,
  updateServiceRecord,
} from "./service";
import { saveServiceImage, saveServicePdf } from "./uploads";
import { serviceInputSchema, servicePartSchema } from "./validators";
import { isVerificationStatus } from "./verification";

export type ServiceActionState = {
  ok: boolean;
  error?: string;
};

function parseParts(formData: FormData) {
  const names = formData.getAll("partName").map(String);
  const partNumbers = formData.getAll("partNumber").map(String);
  const quantities = formData.getAll("partQty").map(String);
  const unitCosts = formData.getAll("partUnitCost").map(String);

  const parts = [];
  for (let i = 0; i < names.length; i++) {
    const name = names[i]?.trim();
    if (!name) continue;
    const parsed = servicePartSchema.safeParse({
      name,
      partNumber: partNumbers[i] || "",
      quantity: quantities[i] || "1",
      unitCost: unitCosts[i] || null,
    });
    if (parsed.success) parts.push(parsed.data);
  }
  return parts;
}

function parseInput(formData: FormData) {
  return serviceInputSchema.safeParse({
    type: formData.get("type"),
    servedAt: formData.get("servedAt"),
    odometerKm: formData.get("odometerKm"),
    notes: formData.get("notes") || "",
    workshop: formData.get("workshop") || "",
    costTotal: formData.get("costTotal") || null,
    currency: formData.get("currency") || "EUR",
    verificationStatus: formData.get("verificationStatus") || "owner",
    parts: parseParts(formData),
  });
}

async function collectFiles(formData: FormData) {
  const files: {
    kind: "image" | "pdf";
    url: string;
    fileName: string;
    mime: string;
    sizeBytes: number;
  }[] = [];

  const images = formData.getAll("images");
  for (const item of images) {
    if (item instanceof File && item.size > 0) {
      const saved = await saveServiceImage(item);
      files.push(saved);
    }
  }

  const pdf = formData.get("receiptPdf");
  if (pdf instanceof File && pdf.size > 0) {
    files.push(await saveServicePdf(pdf));
  }

  return files;
}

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

export async function createServiceAction(
  _prev: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (!vehicleId) return { ok: false, error: "validation" };

  const parsed = parseInput(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    const files = await collectFiles(formData);
    const record = await createServiceRecord(
      user.id,
      vehicleId,
      parsed.data,
      files,
    );
    redirect(`/${locale}/app/vehicles/${vehicleId}/services/${record.id}`);
  } catch (error) {
    rethrowRedirect(error);
    const message = error instanceof Error ? error.message : "server";
    if (
      [
        "INVALID_IMAGE_TYPE",
        "IMAGE_TOO_LARGE",
        "INVALID_PDF_TYPE",
        "PDF_TOO_LARGE",
        "VEHICLE_NOT_FOUND",
      ].includes(message)
    ) {
      return { ok: false, error: message.toLowerCase() };
    }
    return { ok: false, error: "server" };
  }
}

export async function updateServiceAction(
  _prev: ServiceActionState,
  formData: FormData,
): Promise<ServiceActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };

  const locale = String(formData.get("locale") || user.locale || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  const serviceId = String(formData.get("serviceId") || "");
  if (!vehicleId || !serviceId) return { ok: false, error: "validation" };

  const parsed = parseInput(formData);
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    const files = await collectFiles(formData);
    const record = await updateServiceRecord(
      user.id,
      serviceId,
      parsed.data,
      files,
    );
    if (!record) return { ok: false, error: "not_found" };
    redirect(`/${locale}/app/vehicles/${vehicleId}/services/${record.id}`);
  } catch (error) {
    rethrowRedirect(error);
    const message = error instanceof Error ? error.message : "server";
    if (
      [
        "INVALID_IMAGE_TYPE",
        "IMAGE_TOO_LARGE",
        "INVALID_PDF_TYPE",
        "PDF_TOO_LARGE",
      ].includes(message)
    ) {
      return { ok: false, error: message.toLowerCase() };
    }
    return { ok: false, error: "server" };
  }
}

export async function deleteServiceAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  if (!user) redirect(`/${locale}/login`);

  const serviceId = String(formData.get("serviceId") || "");
  if (serviceId) await deleteServiceRecord(user.id, serviceId);
  redirect(`/${locale}/app/vehicles/${vehicleId}`);
}

export async function setVerificationAction(formData: FormData): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || user?.locale || "en");
  const vehicleId = String(formData.get("vehicleId") || "");
  const serviceId = String(formData.get("serviceId") || "");
  const statusRaw = String(formData.get("verificationStatus") || "");
  if (!user) redirect(`/${locale}/login`);

  if (serviceId && isVerificationStatus(statusRaw)) {
    await setServiceVerification(user.id, serviceId, statusRaw);
  }

  redirect(`/${locale}/app/vehicles/${vehicleId}/services/${serviceId}`);
}
