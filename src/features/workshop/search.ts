import { and, eq, ilike, isNull, or } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopCustomers,
  workshopVehicles,
  workshopWorkOrders,
} from "@/lib/db/schema/workshop";

export type SearchHit = {
  type: "customer" | "vehicle" | "work_order";
  id: string;
  title: string;
  subtitle: string;
  href: string;
};

export async function searchWorkshop(
  workshopId: string,
  query: string,
): Promise<SearchHit[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const pattern = `%${q}%`;
  const db = await getDb();
  const hits: SearchHit[] = [];

  const customers = await db
    .select()
    .from(workshopCustomers)
    .where(
      and(
        eq(workshopCustomers.workshopId, workshopId),
        isNull(workshopCustomers.archivedAt),
        or(
          ilike(workshopCustomers.firstName, pattern),
          ilike(workshopCustomers.lastName, pattern),
          ilike(workshopCustomers.phone, pattern),
          ilike(workshopCustomers.email, pattern),
        ),
      ),
    )
    .limit(10);

  for (const c of customers) {
    hits.push({
      type: "customer",
      id: c.id,
      title: `${c.firstName} ${c.lastName}`,
      subtitle: c.phone || c.email || "",
      href: `/workshop/customers/${c.id}`,
    });
  }

  const vehicles = await db
    .select()
    .from(workshopVehicles)
    .where(
      and(
        eq(workshopVehicles.workshopId, workshopId),
        isNull(workshopVehicles.archivedAt),
        or(
          ilike(workshopVehicles.make, pattern),
          ilike(workshopVehicles.model, pattern),
          ilike(workshopVehicles.vin, pattern),
          ilike(workshopVehicles.plate, pattern),
        ),
      ),
    )
    .limit(10);

  for (const v of vehicles) {
    hits.push({
      type: "vehicle",
      id: v.id,
      title: `${v.make} ${v.model} (${v.year})`,
      subtitle: [v.plate, v.vin].filter(Boolean).join(" · "),
      href: `/workshop/vehicles/${v.id}`,
    });
  }

  const orders = await db
    .select()
    .from(workshopWorkOrders)
    .where(
      and(
        eq(workshopWorkOrders.workshopId, workshopId),
        isNull(workshopWorkOrders.archivedAt),
        or(
          ilike(workshopWorkOrders.number, pattern),
          ilike(workshopWorkOrders.problem, pattern),
        ),
      ),
    )
    .limit(10);

  for (const o of orders) {
    hits.push({
      type: "work_order",
      id: o.id,
      title: o.number,
      subtitle: o.problem.slice(0, 80),
      href: `/workshop/work-orders/${o.id}`,
    });
  }

  return hits;
}
