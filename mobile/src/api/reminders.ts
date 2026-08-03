import { apiFetch, getToken } from "./client";
import { DEMO_TOKEN } from "../demo/data";

export type Reminder = {
  id: string;
  vehicleId: string;
  vehicleMake?: string;
  vehicleModel?: string;
  type: string;
  title: string | null;
  triggerMode: string;
  dueDate: string | null;
  dueKm: number | null;
  status: string;
  urgency?: string;
  note: string | null;
  currentKm?: number;
};

async function isDemo() {
  return (await getToken()) === DEMO_TOKEN;
}

export async function listReminders(vehicleId?: string) {
  if (await isDemo()) {
    return [
      {
        id: "demo-rem-1",
        vehicleId: "demo-v1",
        vehicleMake: "BMW",
        vehicleModel: "520d",
        type: "oil",
        title: "Oil service",
        triggerMode: "mileage",
        dueDate: null,
        dueKm: 130000,
        status: "active",
        urgency: "due_soon",
        note: null,
        currentKm: 124500,
      },
    ] satisfies Reminder[];
  }
  const params = new URLSearchParams();
  if (vehicleId) params.set("vehicleId", vehicleId);
  const q = params.toString() ? `?${params}` : "";
  return apiFetch<Reminder[]>(`/api/v1/reminders${q}`);
}

export async function createReminder(input: {
  vehicleId: string;
  type: string;
  title?: string;
  triggerMode: "date" | "mileage" | "both";
  dueDate?: string;
  dueKm?: number | null;
  note?: string;
}) {
  if (await isDemo()) {
    return {
      id: `demo-rem-${Date.now()}`,
      vehicleId: input.vehicleId,
      type: input.type,
      title: input.title || null,
      triggerMode: input.triggerMode,
      dueDate: input.dueDate || null,
      dueKm: input.dueKm ?? null,
      status: "active",
      note: input.note || null,
    } satisfies Reminder;
  }
  return apiFetch<Reminder>("/api/v1/reminders", {
    method: "POST",
    body: JSON.stringify({
      notifyDaysBefore: 14,
      notifyKmBefore: 500,
      notifyEmail: true,
      notifyWhatsapp: false,
      notifyViber: false,
      ...input,
    }),
  });
}
