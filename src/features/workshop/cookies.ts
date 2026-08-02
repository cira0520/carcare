import { cookies } from "next/headers";

export const WORKSHOP_COOKIE = "cc_workshop";

export async function getActiveWorkshopId(): Promise<string | null> {
  const store = await cookies();
  return store.get(WORKSHOP_COOKIE)?.value ?? null;
}

export async function setActiveWorkshopId(workshopId: string): Promise<void> {
  const store = await cookies();
  store.set(WORKSHOP_COOKIE, workshopId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}
