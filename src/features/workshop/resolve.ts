import { redirect } from "next/navigation";
import {
  getPrimaryWorkshopAccess,
  getWorkshopAccess,
  listMembershipsForUser,
  type WorkshopAccess,
} from "./access";
import { getActiveWorkshopId, setActiveWorkshopId } from "./cookies";

export async function resolveWorkshopContext(
  userId: string,
  locale: string,
): Promise<WorkshopAccess> {
  const memberships = await listMembershipsForUser(userId);
  if (memberships.length === 0) {
    redirect(`/${locale}/workshop/onboarding`);
  }

  const cookieId = await getActiveWorkshopId();
  const access =
    (cookieId
      ? memberships.find((m) => m.workshop.id === cookieId)
      : null) ?? memberships[0];

  if (cookieId !== access.workshop.id) {
    await setActiveWorkshopId(access.workshop.id);
  }

  return access;
}

export async function resolveWorkshopOrNull(
  userId: string,
): Promise<WorkshopAccess | null> {
  const cookieId = await getActiveWorkshopId();
  if (cookieId) {
    const access = await getWorkshopAccess(userId, cookieId);
    if (access) return access;
  }
  return getPrimaryWorkshopAccess(userId);
}
