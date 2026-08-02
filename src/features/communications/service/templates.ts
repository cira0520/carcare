import { and, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import {
  workshopMessageTemplates,
  type CommTriggerKey,
  type WorkshopMessageTemplate,
} from "@/lib/db/schema/communications";

export type TemplateInput = {
  name: string;
  body: string;
  subject?: string | null;
  triggerKey?: string | null;
  channel?: string | null;
  locale?: string;
};

export async function listTemplates(
  workshopId: string,
): Promise<WorkshopMessageTemplate[]> {
  const db = await getDb();
  return db
    .select()
    .from(workshopMessageTemplates)
    .where(
      and(
        eq(workshopMessageTemplates.workshopId, workshopId),
        isNull(workshopMessageTemplates.archivedAt),
      ),
    )
    .orderBy(desc(workshopMessageTemplates.updatedAt));
}

export async function getTemplate(
  workshopId: string,
  templateId: string,
): Promise<WorkshopMessageTemplate | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopMessageTemplates)
    .where(
      and(
        eq(workshopMessageTemplates.id, templateId),
        eq(workshopMessageTemplates.workshopId, workshopId),
        isNull(workshopMessageTemplates.archivedAt),
      ),
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function findTemplateForTrigger(
  workshopId: string,
  triggerKey: CommTriggerKey | string,
  locale?: string,
): Promise<WorkshopMessageTemplate | null> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(workshopMessageTemplates)
    .where(
      and(
        eq(workshopMessageTemplates.workshopId, workshopId),
        eq(workshopMessageTemplates.triggerKey, triggerKey),
        isNull(workshopMessageTemplates.archivedAt),
      ),
    )
    .orderBy(desc(workshopMessageTemplates.updatedAt));

  if (locale) {
    const match = rows.find((r: WorkshopMessageTemplate) => r.locale === locale);
    if (match) return match;
  }
  return rows[0] ?? null;
}

export async function createTemplate(
  workshopId: string,
  input: TemplateInput,
): Promise<WorkshopMessageTemplate> {
  const db = await getDb();
  const rows = await db
    .insert(workshopMessageTemplates)
    .values({
      workshopId,
      name: input.name.trim(),
      body: input.body,
      subject: input.subject?.trim() || null,
      triggerKey: input.triggerKey || null,
      channel: input.channel || null,
      locale: input.locale || "sr",
    })
    .returning();
  return rows[0]!;
}

export async function updateTemplate(
  workshopId: string,
  templateId: string,
  input: TemplateInput,
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshopMessageTemplates)
    .set({
      name: input.name.trim(),
      body: input.body,
      subject: input.subject?.trim() || null,
      triggerKey: input.triggerKey || null,
      channel: input.channel || null,
      locale: input.locale || "sr",
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workshopMessageTemplates.id, templateId),
        eq(workshopMessageTemplates.workshopId, workshopId),
      ),
    );
}

export async function archiveTemplate(
  workshopId: string,
  templateId: string,
): Promise<void> {
  const db = await getDb();
  await db
    .update(workshopMessageTemplates)
    .set({ archivedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(workshopMessageTemplates.id, templateId),
        eq(workshopMessageTemplates.workshopId, workshopId),
      ),
    );
}

export const DEFAULT_SYSTEM_TEMPLATES: Array<{
  name: string;
  triggerKey: string;
  subject: string;
  body: string;
  locale: string;
}> = [
  {
    name: "Vozilo spremno",
    triggerKey: "ready_for_pickup",
    subject: "Vaše vozilo je spremno",
    body: `Poštovani {{ime}},

Vaše vozilo {{marka}} {{model}} uspešno je servisirano i spremno za preuzimanje.

Hvala na ukazanom poverenju.

{{naziv_servisa}}
{{telefon_servisa}}`,
    locale: "sr",
  },
  {
    name: "Vehicle ready",
    triggerKey: "ready_for_pickup",
    subject: "Your vehicle is ready",
    body: `Dear {{ime}},

Your vehicle {{marka}} {{model}} has been serviced and is ready for pickup.

Thank you for your trust.

{{naziv_servisa}}
{{telefon_servisa}}`,
    locale: "en",
  },
  {
    name: "Vozilo primljeno",
    triggerKey: "vehicle_received",
    subject: "Vozilo primljeno u servis",
    body: `Poštovani {{ime}},

Primili smo vaše vozilo {{marka}} {{model}} ({{registracija}}) u servis.

{{naziv_servisa}}`,
    locale: "sr",
  },
  {
    name: "Popravka završena",
    triggerKey: "repair_completed",
    subject: "Popravka je završena",
    body: `Poštovani {{ime}},

Popravka na vozilu {{marka}} {{model}} je završena.

{{naziv_servisa}}`,
    locale: "sr",
  },
  {
    name: "Termin zakazan",
    triggerKey: "appointment_scheduled",
    subject: "Termin zakazan",
    body: `Poštovani {{ime}},

Vaš termin je zakazan za {{termin}}.

Vozilo: {{marka}} {{model}}

{{naziv_servisa}}
{{telefon_servisa}}`,
    locale: "sr",
  },
];

export async function seedSystemTemplates(workshopId: string): Promise<void> {
  const existing = await listTemplates(workshopId);
  if (existing.length > 0) return;
  const db = await getDb();
  for (const t of DEFAULT_SYSTEM_TEMPLATES) {
    await db.insert(workshopMessageTemplates).values({
      workshopId,
      name: t.name,
      triggerKey: t.triggerKey,
      subject: t.subject,
      body: t.body,
      locale: t.locale,
      isSystem: true,
    });
  }
}
