"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/session";
import { requireWorkshopPermission, getPrimaryWorkshopAccess } from "./access";
import { setActiveWorkshopId } from "./cookies";
import { createWorkshopForOwner } from "./service/workshops";
import { createCustomer, updateCustomer } from "./service/customers";
import { createVehicle, updateVehicle } from "./service/vehicles";
import { requestVehicleLink } from "./service/vehicle-links";
import {
  createWorkOrder,
  updateWorkOrderStatus,
  createServiceRecord,
} from "./service/work-orders";
import { inviteMemberByEmail } from "./service/team";
import { updateWorkshop } from "./service/workshops";
import { createReview } from "./service/reviews";
import { WORKSHOP_TYPES, WORK_ORDER_STATUSES, WORKSHOP_ROLES } from "@/lib/db/schema/workshop";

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

const onboardingSchema = z.object({
  name: z.string().trim().min(2).max(160),
  type: z.enum(WORKSHOP_TYPES),
  specializations: z.string().trim().max(500).optional().or(z.literal("")),
  taxId: z.string().trim().min(5).max(40),
  companyNumber: z.string().trim().min(5).max(40),
  address: z.string().trim().min(3).max(255),
  city: z.string().trim().min(2).max(120),
  country: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(6).max(40),
  email: z.string().trim().email(),
  website: z.string().trim().max(255).optional().or(z.literal("")),
  contactPerson: z.string().trim().min(2).max(120),
  description: z.string().trim().max(4000).optional().or(z.literal("")),
  employeeCount: z.coerce.number().int().min(1).max(5000).optional(),
});

export type WorkshopActionState = { ok: boolean; error?: string };

export async function onboardWorkshopAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || user.locale || "en");

  const existing = await getPrimaryWorkshopAccess(user.id);
  if (existing) {
    await setActiveWorkshopId(existing.workshop.id);
    redirect(`/${locale}/workshop`);
  }

  const websiteRaw = String(formData.get("website") || "").trim();
  const parsed = onboardingSchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type") || "auto_service",
    specializations: formData.get("specializations") || "",
    taxId: formData.get("taxId") || "",
    companyNumber: formData.get("companyNumber") || "",
    address: formData.get("address") || "",
    city: formData.get("city") || "",
    country: formData.get("country") || "",
    phone: formData.get("phone") || "",
    email: formData.get("email") || "",
    website: websiteRaw,
    contactPerson: formData.get("contactPerson") || "",
    description: formData.get("description") || "",
    employeeCount: formData.get("employeeCount") || undefined,
  });
  if (!parsed.success) return { ok: false, error: "validation" };

  try {
    if (parsed.data.contactPerson && parsed.data.contactPerson !== user.name) {
      const { getDb } = await import("@/lib/db/client");
      const { users } = await import("@/lib/db/schema");
      const { eq } = await import("drizzle-orm");
      const db = await getDb();
      await db
        .update(users)
        .set({ name: parsed.data.contactPerson, updatedAt: new Date() })
        .where(eq(users.id, user.id));
    }

    const workshop = await createWorkshopForOwner(user.id, {
      name: parsed.data.name,
      type: parsed.data.type,
      specializations: parsed.data.specializations || undefined,
      taxId: parsed.data.taxId,
      companyNumber: parsed.data.companyNumber,
      address: parsed.data.address,
      city: parsed.data.city,
      country: parsed.data.country,
      phone: parsed.data.phone,
      email: parsed.data.email,
      website: parsed.data.website || null,
      description: parsed.data.description || null,
      employeeCount: parsed.data.employeeCount ?? null,
    });
    await setActiveWorkshopId(workshop.id);
    redirect(`/${locale}/workshop`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function createCustomerAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "customers.write");
    const customer = await createCustomer(workshopId, user.id, {
      firstName: String(formData.get("firstName") || ""),
      lastName: String(formData.get("lastName") || ""),
      phone: String(formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
      address: String(formData.get("address") || "") || null,
      notes: String(formData.get("notes") || "") || null,
    });
    redirect(`/${locale}/workshop/customers/${customer.id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function updateCustomerAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  const customerId = String(formData.get("customerId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "customers.write");
    await updateCustomer(workshopId, customerId, user.id, {
      firstName: String(formData.get("firstName") || ""),
      lastName: String(formData.get("lastName") || ""),
      phone: String(formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
      address: String(formData.get("address") || "") || null,
      notes: String(formData.get("notes") || "") || null,
      whatsappPhone: String(formData.get("whatsappPhone") || "") || null,
      viberPhone: String(formData.get("viberPhone") || "") || null,
      preferredChannel: String(formData.get("preferredChannel") || "whatsapp"),
      marketingConsent: formData.get("marketingConsent") === "on",
      transactionalConsent: formData.get("transactionalConsent") === "on",
    });
    redirect(`/${locale}/workshop/customers/${customerId}`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

/**
 * Asks the owner to attach this workshop's service history to their vehicle.
 * The workshop never learns whether the VIN exists until the owner approves.
 */
export async function requestVehicleLinkAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  const vehicleId = String(formData.get("vehicleId") || "");

  try {
    await requireWorkshopPermission(user.id, workshopId, "vehicles.write");
    const result = await requestVehicleLink(workshopId, vehicleId);
    if (!result.ok) return { ok: false, error: result.error };
    revalidatePath(`/${locale}/workshop/vehicles/${vehicleId}`);
    return { ok: true };
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function createVehicleAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "vehicles.write");
    const vehicle = await createVehicle(workshopId, user.id, {
      customerId: String(formData.get("customerId") || ""),
      make: String(formData.get("make") || ""),
      model: String(formData.get("model") || ""),
      year: Number(formData.get("year") || new Date().getFullYear()),
      engine: String(formData.get("engine") || "") || null,
      fuel: String(formData.get("fuel") || "petrol"),
      transmission: String(formData.get("transmission") || "manual"),
      vin: String(formData.get("vin") || "") || null,
      plate: String(formData.get("plate") || "") || null,
      currentKm: Number(formData.get("currentKm") || 0),
      color: String(formData.get("color") || "") || null,
      notes: String(formData.get("notes") || "") || null,
    });
    redirect(`/${locale}/workshop/vehicles/${vehicle.id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function updateVehicleAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  const vehicleId = String(formData.get("vehicleId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "vehicles.write");
    await updateVehicle(workshopId, vehicleId, user.id, {
      make: String(formData.get("make") || ""),
      model: String(formData.get("model") || ""),
      year: Number(formData.get("year") || new Date().getFullYear()),
      engine: String(formData.get("engine") || "") || null,
      fuel: String(formData.get("fuel") || "petrol"),
      transmission: String(formData.get("transmission") || "manual"),
      vin: String(formData.get("vin") || "") || null,
      plate: String(formData.get("plate") || "") || null,
      currentKm: Number(formData.get("currentKm") || 0),
      color: String(formData.get("color") || "") || null,
      notes: String(formData.get("notes") || "") || null,
    });
    redirect(`/${locale}/workshop/vehicles/${vehicleId}`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function createWorkOrderAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "work_orders.write");
    const scheduledRaw = String(formData.get("scheduledAt") || "");
    const wo = await createWorkOrder(workshopId, user.id, {
      customerId: String(formData.get("customerId") || ""),
      vehicleId: String(formData.get("vehicleId") || ""),
      problem: String(formData.get("problem") || ""),
      priority: (String(formData.get("priority") || "medium") as
        | "low"
        | "medium"
        | "high"),
      status: "scheduled",
      scheduledAt: scheduledRaw ? new Date(scheduledRaw) : null,
      estimatedHours: String(formData.get("estimatedHours") || "") || null,
      notes: String(formData.get("notes") || "") || null,
    });
    redirect(`/${locale}/workshop/work-orders/${wo.id}`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function setWorkOrderStatusAction(
  formData: FormData,
): Promise<void> {
  const user = await getSessionUser();
  const locale = String(formData.get("locale") || "en");
  if (!user) redirect(`/${locale}/login`);
  const workshopId = String(formData.get("workshopId") || "");
  const workOrderId = String(formData.get("workOrderId") || "");
  const status = String(formData.get("status") || "");
  if (!(WORK_ORDER_STATUSES as readonly string[]).includes(status)) {
    redirect(`/${locale}/workshop/work-orders/${workOrderId}`);
  }
  await requireWorkshopPermission(user.id, workshopId, "work_orders.write");
  await updateWorkOrderStatus(
    workshopId,
    workOrderId,
    user.id,
    status as (typeof WORK_ORDER_STATUSES)[number],
  );
  redirect(`/${locale}/workshop/work-orders/${workOrderId}`);
}

export async function createRecordAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "records.write");
    await createServiceRecord(workshopId, user.id, {
      customerId: String(formData.get("customerId") || ""),
      vehicleId: String(formData.get("vehicleId") || ""),
      workOrderId: String(formData.get("workOrderId") || "") || null,
      servedAt:
        String(formData.get("servedAt") || "") ||
        new Date().toISOString().slice(0, 10),
      odometerKm: formData.get("odometerKm")
        ? Number(formData.get("odometerKm"))
        : null,
      diagnosis: String(formData.get("diagnosis") || "") || null,
      workDone: String(formData.get("workDone") || "") || null,
      partsJson: String(formData.get("partsJson") || "") || null,
      laborCost: String(formData.get("laborCost") || "0"),
      partsCost: String(formData.get("partsCost") || "0"),
      notes: String(formData.get("notes") || "") || null,
    });
    redirect(`/${locale}/workshop/records`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function inviteMemberAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  const email = String(formData.get("email") || "").toLowerCase();
  const role = String(formData.get("role") || "mechanic");
  if (!(WORKSHOP_ROLES as readonly string[]).includes(role)) {
    return { ok: false, error: "validation" };
  }
  try {
    await requireWorkshopPermission(user.id, workshopId, "team.write");
    await inviteMemberByEmail(
      workshopId,
      user.id,
      email,
      role as (typeof WORKSHOP_ROLES)[number],
    );
    redirect(`/${locale}/workshop/team`);
  } catch (error) {
    rethrowRedirect(error);
    const msg = error instanceof Error ? error.message : "server";
    if (
      ["USER_NOT_FOUND", "ALREADY_MEMBER", "PLAN_LIMIT_USERS"].includes(msg)
    ) {
      return { ok: false, error: msg.toLowerCase() };
    }
    return { ok: false, error: "server" };
  }
}

export async function updateWorkshopSettingsAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "settings.write");
    await updateWorkshop(workshopId, {
      name: String(formData.get("name") || ""),
      type: String(formData.get("type") || "auto_service") as (typeof WORKSHOP_TYPES)[number],
      specializations: String(formData.get("specializations") || "") || undefined,
      taxId: String(formData.get("taxId") || "") || null,
      companyNumber: String(formData.get("companyNumber") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
      website: String(formData.get("website") || "") || null,
      address: String(formData.get("address") || "") || null,
      city: String(formData.get("city") || "") || null,
      country: String(formData.get("country") || "") || null,
      description: String(formData.get("description") || "") || null,
      hoursJson: String(formData.get("hoursJson") || "") || null,
    });
    redirect(`/${locale}/workshop/settings`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}

export async function createReviewAction(
  _prev: WorkshopActionState,
  formData: FormData,
): Promise<WorkshopActionState> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "unauthorized" };
  const locale = String(formData.get("locale") || "en");
  const workshopId = String(formData.get("workshopId") || "");
  try {
    await requireWorkshopPermission(user.id, workshopId, "reviews.write");
    await createReview(workshopId, user.id, {
      authorName: String(formData.get("authorName") || ""),
      rating: Number(formData.get("rating") || 5),
      comment: String(formData.get("comment") || "") || null,
    });
    redirect(`/${locale}/workshop/settings`);
  } catch (error) {
    rethrowRedirect(error);
    return { ok: false, error: "server" };
  }
}
