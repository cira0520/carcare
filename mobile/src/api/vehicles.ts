import { apiFetch } from "./client";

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

export async function listVehicles() {
  return apiFetch<Vehicle[]>("/api/v1/vehicles");
}

export async function getVehicle(id: string) {
  return apiFetch<Vehicle>(`/api/v1/vehicles/${id}`);
}

export async function listServices(vehicleId: string) {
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
  return apiFetch<PassportState>(`/api/v1/vehicles/${vehicleId}/passport`);
}

export async function enablePassport(vehicleId: string) {
  return apiFetch<PassportState>(`/api/v1/vehicles/${vehicleId}/passport`, {
    method: "POST",
    body: JSON.stringify({ action: "enable" }),
  });
}

export async function getAdvisor(vehicleId: string) {
  return apiFetch<AdvisorPanel>(`/api/v1/vehicles/${vehicleId}/advisor`);
}

export async function askAdvisor(
  vehicleId: string,
  question: string,
  locale = "en",
) {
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
