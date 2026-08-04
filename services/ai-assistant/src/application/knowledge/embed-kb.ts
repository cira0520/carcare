import type { PrismaClient } from "@prisma/client";
import type { AppPorts } from "../../domain/ports/index.js";
import { ingestDocument } from "../ingest/ingest-document.js";

/**
 * Materialize structured automotive KB rows into RAG documents + embeddings
 * so semantic search can retrieve DTC / TSB / maintenance context.
 */
export async function embedKnowledgeBase(
  ports: AppPorts,
  prisma: PrismaClient,
  opts?: { limitDtcs?: number; skipExisting?: boolean },
): Promise<{ documents: number; chunks: number }> {
  let documents = 0;
  let chunks = 0;
  const limit = opts?.limitDtcs ?? 5000;

  const dtcs = await prisma.obdDtc.findMany({
    take: limit,
    where: { isSkeleton: false },
    include: {
      symptoms: true,
      causes: true,
      diagnosticSteps: { orderBy: { stepOrder: "asc" } },
      procedures: { include: { partNumbers: true } },
    },
    orderBy: { code: "asc" },
  });

  for (const d of dtcs) {
    const title = `OBD-II ${d.code}: ${d.titleEn}`;
    if (opts?.skipExisting !== false) {
      const existing = await prisma.document.findFirst({
        where: { fileName: `kb-dtc-${d.code}.md` },
      });
      if (existing) continue;
    }

    const body = [
      `# ${d.code} — ${d.titleEn}`,
      d.titleSr ? `SR: ${d.titleSr}` : "",
      "",
      `System: ${d.system || "unknown"} | Urgency: ${d.urgency}`,
      "",
      "## Meaning",
      d.meaningEn,
      d.meaningSr || "",
      "",
      "## Symptoms",
      ...d.symptoms.map((s) => `- (${s.language}) ${s.description}`),
      "",
      "## Possible causes",
      ...d.causes.map((c) => `- [${c.likelihood}%] (${c.language}) ${c.description}`),
      "",
      "## Diagnostic steps",
      ...d.diagnosticSteps.map(
        (s) => `${s.stepOrder}. (${s.language}) ${s.instruction}`,
      ),
      "",
      "## Repair procedures",
      ...d.procedures.flatMap((p) => [
        `### ${p.title} [${p.difficulty}] ~${p.estimatedMinutes ?? "?"} min | ${p.estimatedCostMin ?? "?"}-${p.estimatedCostMax ?? "?"} ${p.currency}`,
        p.steps,
        ...p.partNumbers.map(
          (pn) => `- OEM ${pn.oemNumber}: ${pn.name}${pn.manufacturerHint ? ` (${pn.manufacturerHint})` : ""}`,
        ),
      ]),
    ]
      .filter((l) => l !== undefined)
      .join("\n");

    const result = await ingestDocument(ports, {
      title,
      fileName: `kb-dtc-${d.code}.md`,
      mimeType: "text/markdown",
      language: "en",
      buffer: Buffer.from(body, "utf8"),
      metadata: { kind: "obd_dtc", code: d.code, source: "knowledge_base" },
    });
    documents += 1;
    chunks += result.chunkCount;
  }

  // Code families
  const families = await prisma.codeFamily.findMany();
  for (const f of families) {
    const existing = await prisma.document.findFirst({
      where: { fileName: `kb-family-${f.prefix}.md` },
    });
    if (existing && opts?.skipExisting !== false) continue;
    const body = [
      `# DTC Family ${f.prefix}`,
      f.titleEn,
      f.titleSr || "",
      "",
      f.meaningEn,
      f.meaningSr || "",
      `System: ${f.system || "n/a"} | Default urgency: ${f.urgency}`,
    ].join("\n");
    const result = await ingestDocument(ports, {
      title: `DTC family ${f.prefix}`,
      fileName: `kb-family-${f.prefix}.md`,
      mimeType: "text/markdown",
      language: "en",
      buffer: Buffer.from(body, "utf8"),
      metadata: { kind: "code_family", prefix: f.prefix },
    });
    documents += 1;
    chunks += result.chunkCount;
  }

  // TSBs + recalls (brief)
  const tsbs = await prisma.technicalServiceBulletin.findMany({
    include: { manufacturer: true },
    take: 500,
  });
  for (const t of tsbs) {
    const fname = `kb-tsb-${t.manufacturer.name}-${t.bulletinNumber}.md`.replace(
      /[^a-zA-Z0-9._-]/g,
      "_",
    );
    const existing = await prisma.document.findFirst({ where: { fileName: fname } });
    if (existing && opts?.skipExisting !== false) continue;
    const body = `# TSB ${t.bulletinNumber} (${t.manufacturer.name})\n\n${t.title}\n\n${t.summary}\nYears: ${t.appliesFromYear ?? "?"}–${t.appliesToYear ?? "?"}`;
    const result = await ingestDocument(ports, {
      title: `TSB ${t.bulletinNumber}`,
      fileName: fname,
      mimeType: "text/markdown",
      language: "en",
      buffer: Buffer.from(body, "utf8"),
      metadata: { kind: "tsb", bulletinNumber: t.bulletinNumber },
    });
    documents += 1;
    chunks += result.chunkCount;
  }

  const recalls = await prisma.recall.findMany({
    include: { manufacturer: true },
    take: 500,
  });
  for (const r of recalls) {
    const fname = `kb-recall-${r.manufacturer.name}-${r.recallNumber}.md`.replace(
      /[^a-zA-Z0-9._-]/g,
      "_",
    );
    const existing = await prisma.document.findFirst({ where: { fileName: fname } });
    if (existing && opts?.skipExisting !== false) continue;
    const body = `# Recall ${r.recallNumber} (${r.manufacturer.name})\n\n${r.title}\nSeverity: ${r.severity}\n\n${r.summary}`;
    const result = await ingestDocument(ports, {
      title: `Recall ${r.recallNumber}`,
      fileName: fname,
      mimeType: "text/markdown",
      language: "en",
      buffer: Buffer.from(body, "utf8"),
      metadata: { kind: "recall", recallNumber: r.recallNumber },
    });
    documents += 1;
    chunks += result.chunkCount;
  }

  // Maintenance + fluids snapshot per popular engines
  const intervals = await prisma.maintenanceInterval.findMany({
    take: 400,
    include: {
      generation: { include: { model: { include: { manufacturer: true } } } },
      engineVariant: true,
    },
  });
  const byKey = new Map<string, typeof intervals>();
  for (const iv of intervals) {
    const key = iv.generationId || iv.engineVariantId || iv.id;
    const arr = byKey.get(key) ?? [];
    arr.push(iv);
    byKey.set(key, arr);
  }
  for (const [, group] of byKey) {
    const sample = group[0]!;
    const mfr = sample.generation?.model?.manufacturer?.name || "Generic";
    const model = sample.generation?.model?.name || "Vehicle";
    const gen = sample.generation?.name || "";
    const fname = `kb-maint-${mfr}-${model}-${gen}.md`.replace(/[^a-zA-Z0-9._-]/g, "_");
    const existing = await prisma.document.findFirst({ where: { fileName: fname } });
    if (existing && opts?.skipExisting !== false) continue;
    const body = [
      `# Maintenance — ${mfr} ${model} ${gen}`,
      ...group.map(
        (g) =>
          `- ${g.title}: every ${g.intervalKm ?? "?"} km / ${g.intervalMonths ?? "?"} mo — ${g.description || ""}`,
      ),
    ].join("\n");
    const result = await ingestDocument(ports, {
      title: `Maintenance ${mfr} ${model}`,
      fileName: fname,
      mimeType: "text/markdown",
      language: "en",
      buffer: Buffer.from(body, "utf8"),
      metadata: { kind: "maintenance" },
    });
    documents += 1;
    chunks += result.chunkCount;
  }

  ports.logger.info({ documents, chunks }, "knowledge base embedded for RAG");
  return { documents, chunks };
}
