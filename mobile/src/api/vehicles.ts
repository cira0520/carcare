import { apiFetch, getToken } from "./client";
import { me } from "./auth";
import {
  getDemoAdvisor,
  getDemoPassport,
  getDemoProfileIdFromToken,
  getDemoServices,
  getDemoVehicle,
  getDemoVehiclesForProfile,
  isDemoToken,
  pickDemoAdvisorReply,
} from "../demo/data";

export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  engine?: string | null;
  fuel: string;
  transmission: string;
  vin?: string | null;
  currentKm: number;
  photoUrl?: string | null;
};

export type ServiceRecord = {
  id: string;
  type: string;
  servedAt: string;
  odometerKm: number | null;
  workshop: string | null;
  notes: string | null;
  costTotal: string | null;
  currency: string;
};

export type PassportState = {
  enabled: boolean;
  token: string | null;
  publicUrl: string | null;
  qrDataUrl: string | null;
};

export type AdvisorPanel = {
  messages: Array<{
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: string;
  }>;
  quota: {
    plan: string;
    used: number;
    limit: number;
    remaining: number;
  };
};

async function demoProfileId() {
  return getDemoProfileIdFromToken(await getToken());
}

async function isDemo() {
  return isDemoToken(await getToken());
}

export async function listVehicles() {
  if (await isDemo()) {
    return getDemoVehiclesForProfile(await demoProfileId());
  }
  return apiFetch<Vehicle[]>("/api/v1/vehicles");
}

export async function createVehicle(input: {
  make: string;
  model: string;
  year: number;
  fuel: string;
  transmission: string;
  currentKm: number;
  engine?: string;
  vin?: string;
}) {
  if (await isDemo()) {
    return {
      id: `demo-new-${Date.now()}`,
      make: input.make,
      model: input.model,
      year: input.year,
      engine: input.engine || "—",
      fuel: input.fuel,
      transmission: input.transmission,
      vin: input.vin || null,
      currentKm: input.currentKm,
      photoUrl: null,
    } satisfies Vehicle;
  }
  return apiFetch<Vehicle>("/api/v1/vehicles", {
    method: "POST",
    body: JSON.stringify({
      ...input,
      engine: input.engine?.trim() || "—",
      vin: input.vin || "",
    }),
  });
}

export async function getVehicle(id: string) {
  if (await isDemo()) {
    const v = getDemoVehicle(id);
    if (!v) throw new Error("Vehicle not found");
    return v;
  }
  return apiFetch<Vehicle>(`/api/v1/vehicles/${id}`);
}

export async function listServices(vehicleId: string) {
  if (await isDemo()) return getDemoServices(vehicleId);
  return apiFetch<ServiceRecord[]>(
    `/api/v1/vehicles/${vehicleId}/services`,
  );
}

export async function createService(
  vehicleId: string,
  body: {
    type: string;
    servedAt: string;
    odometerKm: number;
    notes?: string;
    workshop?: string;
    costTotal?: number | null;
    currency?: string;
  },
) {
  if (await isDemo()) {
    return {
      id: `demo-new-${Date.now()}`,
      ...body,
      odometerKm: body.odometerKm,
      workshop: body.workshop || null,
      notes: body.notes || null,
      costTotal: body.costTotal != null ? String(body.costTotal) : null,
      currency: body.currency || "EUR",
    } satisfies ServiceRecord;
  }
  return apiFetch(`/api/v1/vehicles/${vehicleId}/services`, {
    method: "POST",
    body: JSON.stringify({
      verificationStatus: "owner",
      parts: [],
      currency: "EUR",
      ...body,
    }),
  });
}

export async function getPassport(vehicleId: string) {
  if (await isDemo()) {
    const user = await me().catch(() => null);
    return getDemoPassport(vehicleId, user?.locale || "en");
  }
  return apiFetch<PassportState>(`/api/v1/vehicles/${vehicleId}/passport`);
}

export async function enablePassport(vehicleId: string) {
  if (await isDemo()) {
    const user = await me().catch(() => null);
    return getDemoPassport(vehicleId, user?.locale || "en");
  }
  return apiFetch<PassportState>(`/api/v1/vehicles/${vehicleId}/passport`, {
    method: "POST",
    body: JSON.stringify({ action: "enable" }),
  });
}

export async function getAdvisor(vehicleId: string) {
  if (await isDemo()) return getDemoAdvisor(await demoProfileId());
  return apiFetch<AdvisorPanel>(`/api/v1/vehicles/${vehicleId}/advisor`);
}

export async function askAdvisor(
  vehicleId: string,
  question: string,
  locale = "en",
) {
  if (await isDemo()) {
    const profileId = await demoProfileId();
    const panel = getDemoAdvisor(profileId);
    const answer = pickDemoAdvisorReply(question, profileId);
    return {
      ok: true as const,
      answer,
      messages: [
        ...panel.messages,
        {
          id: `u-${Date.now()}`,
          role: "user" as const,
          content: question,
          createdAt: new Date().toISOString(),
        },
        {
          id: `a-${Date.now()}`,
          role: "assistant" as const,
          content: answer,
          createdAt: new Date().toISOString(),
        },
      ],
      quota: panel.quota,
    };
  }
  return apiFetch<{
    ok: true;
    answer: string;
    messages: AdvisorPanel["messages"];
    quota: AdvisorPanel["quota"];
  }>(`/api/v1/vehicles/${vehicleId}/advisor`, {
    method: "POST",
    body: JSON.stringify({ question, locale }),
  });
}

export async function scanReceipt(uri: string, filename = "receipt.jpg") {
  if (await isDemo()) {
    return {
      draft: {
        type: "oil",
        servedAt: new Date().toISOString().slice(0, 10),
        odometerKm: 124500,
        workshop: "Demo Workshop",
        costTotal: 120,
        currency: "EUR",
        notes: "Demo OCR draft — review before saving.",
      },
      ocr: { provider: "demo", confidence: 0.9 },
    };
  }
  const form = new FormData();
  form.append("image", {
    uri,
    name: filename,
    type: "image/jpeg",
  } as unknown as Blob);

  return apiFetch<{
    draft: {
      type: string;
      servedAt: string;
      odometerKm: number;
      workshop: string;
      costTotal: number | null;
      currency: string;
      notes: string;
    };
    ocr: { provider: string; confidence: number };
  }>("/api/v1/receipts/scan", {
    method: "POST",
    body: form,
    headers: {},
  });
}
