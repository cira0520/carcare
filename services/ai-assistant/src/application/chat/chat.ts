import type { AppPorts } from "../../domain/ports/index.js";
import type {
  ChatAnswer,
  Citation,
  VehicleProfile,
} from "../../domain/entities/types.js";
import { semanticSearch } from "../search/semantic-search.js";

export type ChatInput = {
  userId: string;
  question: string;
  vehicleId?: string;
  locale?: string;
  model?: string;
  stream?: boolean;
};

function formatVehicle(profile: VehicleProfile, locale: string): string {
  const sr = locale === "sr";
  const services = profile.serviceHistory
    .slice(0, 8)
    .map((s) => `- ${s.date} | ${s.type} | km=${s.odometerKm ?? "?"} | ${s.title}`)
    .join("\n");
  const dtcs = profile.dtcHistory
    .slice(0, 8)
    .map(
      (d) =>
        `- ${d.code || "—"} | ${d.title} | sev=${d.severity || "?"} | ${d.status}`,
    )
    .join("\n");

  return [
    sr ? "PROFIL VOZILA KORISNIKA:" : "USER VEHICLE PROFILE:",
    `- ${profile.make} ${profile.model} (${profile.year})`,
    `- VIN: ${profile.vin || "unknown"}`,
    `- engine: ${profile.engine || "unknown"}`,
    `- mileage: ${profile.currentKm} km`,
    `- fuel: ${profile.fuel}`,
    `- transmission: ${profile.transmission}`,
    `- country: ${profile.country || "unknown"}`,
    "",
    sr ? "ISTORIJA SERVISA:" : "SERVICE HISTORY:",
    services || "- (none)",
    "",
    sr ? "ISTORIJA DTC / KVAROVA:" : "DTC / FAULT HISTORY:",
    dtcs || "- (none)",
  ].join("\n");
}

function buildSystemPrompt(locale: string, requireRag: boolean): string {
  const sr = locale === "sr";
  return [
    sr
      ? "Ti si CarCare Digital automotive dijagnostički asistent."
      : "You are the CarCare Digital automotive diagnostics assistant.",
    requireRag
      ? sr
        ? "OBAVEZNO: odgovaraj SAMO na osnovu RETRIEVED SOURCES i profila vozila. Ako izvori ne pokrivaju pitanje, reci da nema dovoljno podataka. Nikad ne izmišljaj činjenice, kodove, TSB ili cene."
        : "REQUIRED: answer ONLY from RETRIEVED SOURCES and the vehicle profile. If sources do not cover the question, say there is insufficient data. Never invent facts, codes, TSBs, or prices."
      : "",
    sr
      ? "Format odgovora: Markdown. Uključi: rezime, hitnost (🟢/🟡/🔴) ako je relevantno, korake, i confidence 0–1. Na kraju navedi Sources sa documentId."
      : "Answer format: Markdown. Include: summary, urgency (🟢/🟡/🔴) when relevant, steps, and confidence 0–1. End with Sources listing documentId values.",
    sr
      ? "Interno citiraj izvore; ne haluciniraj OEM procedure koje nisu u kontekstu."
      : "Cite sources internally; do not hallucinate OEM procedures absent from context.",
  ]
    .filter(Boolean)
    .join("\n");
}

function parseConfidence(markdown: string, retrievalScores: number[]): number {
  const m = markdown.match(/confidence[^0-9]*([01](?:\.\d+)?)/i);
  const declared = m ? Number(m[1]) : NaN;
  const retrieval =
    retrievalScores.length > 0
      ? retrievalScores.reduce((a, b) => a + b, 0) / retrievalScores.length
      : 0;
  if (Number.isFinite(declared)) {
    return Math.max(0, Math.min(1, declared * 0.5 + retrieval * 0.5));
  }
  return Math.max(0, Math.min(1, retrieval * 0.9));
}

function toCitations(
  chunks: Awaited<ReturnType<typeof semanticSearch>>["results"],
): Citation[] {
  return chunks.map((c) => ({
    documentId: c.documentId,
    documentTitle: c.documentTitle,
    chunkId: c.chunkId,
    score: Number(c.score.toFixed(4)),
    excerpt: c.content.slice(0, 240),
  }));
}

export async function prepareChatContext(
  ports: AppPorts,
  input: ChatInput,
): Promise<{
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>;
  citations: Citation[];
  profile: VehicleProfile | null;
  model: string;
  locale: string;
  retrievalScores: number[];
}> {
  const locale = input.locale || "en";
  const question = input.question.trim();
  if (!question) throw new Error("question is required");

  const model = input.model || ports.config.OLLAMA_CHAT_MODEL;
  if (!ports.config.allowedModels.includes(model)) {
    throw new Error(`Model not allowed: ${model}`);
  }

  let profile: VehicleProfile | null = null;
  if (input.vehicleId) {
    profile = await ports.vehicles.getByIdForUser(input.userId, input.vehicleId);
  }

  // Always retrieve before generating
  const { results } = await semanticSearch(ports, {
    query: [
      question,
      profile ? `${profile.make} ${profile.model} ${profile.year} ${profile.engine || ""}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
    language: locale === "sr" ? undefined : locale,
  });

  if (ports.config.requireRag && results.length === 0) {
    // Still allow structured DB hits later; for pure LLM path we refuse hallucination
  }

  const citations = toCitations(results);
  const sourceBlock =
    results.length > 0
      ? results
          .map(
            (r, i) =>
              `[#${i + 1}] doc=${r.documentId} title="${r.documentTitle}" score=${r.score.toFixed(3)}\n${r.content}`,
          )
          .join("\n\n")
      : "(no documents retrieved)";

  const messages = [
    { role: "system" as const, content: buildSystemPrompt(locale, ports.config.requireRag) },
    {
      role: "system" as const,
      content: `RETRIEVED SOURCES:\n${sourceBlock}`,
    },
    ...(profile
      ? [{ role: "system" as const, content: formatVehicle(profile, locale) }]
      : []),
    { role: "user" as const, content: question },
  ];

  return {
    messages,
    citations,
    profile,
    model,
    locale,
    retrievalScores: results.map((r) => r.score),
  };
}

export async function chatOnce(ports: AppPorts, input: ChatInput): Promise<ChatAnswer> {
  const ctx = await prepareChatContext(ports, input);

  if (ports.config.requireRag && ctx.citations.length === 0) {
    const markdown =
      ctx.locale === "sr"
        ? [
            "## Rezime",
            "Nemam dovoljno proverenih izvora u bazi znanja za pouzdan odgovor. Neću nagađati.",
            "",
            "## Confidence",
            "0.05",
            "",
            "## Sources",
            "- (none)",
          ].join("\n")
        : [
            "## Summary",
            "I do not have enough verified knowledge-base sources for a reliable answer. I will not guess.",
            "",
            "## Confidence",
            "0.05",
            "",
            "## Sources",
            "- (none)",
          ].join("\n");

    const answer: ChatAnswer = {
      markdown,
      confidence: 0.05,
      citations: [],
      model: ctx.model,
      locale: ctx.locale,
      usedVehicleProfile: Boolean(ctx.profile),
    };
    await ports.chatAudit.save({
      userId: input.userId,
      vehicleId: input.vehicleId,
      locale: ctx.locale,
      question: input.question,
      answerMarkdown: markdown,
      confidence: answer.confidence,
      sources: [],
      model: ctx.model,
    });
    return answer;
  }

  const markdown = await ports.llm.chat(ctx.messages, {
    model: ctx.model,
    temperature: 0.15,
  });
  const confidence = parseConfidence(markdown, ctx.retrievalScores);
  const answer: ChatAnswer = {
    markdown,
    confidence,
    citations: ctx.citations,
    model: ctx.model,
    locale: ctx.locale,
    usedVehicleProfile: Boolean(ctx.profile),
  };

  await ports.chatAudit.save({
    userId: input.userId,
    vehicleId: input.vehicleId,
    locale: ctx.locale,
    question: input.question,
    answerMarkdown: markdown,
    confidence,
    sources: ctx.citations,
    model: ctx.model,
  });

  return answer;
}

export async function* chatStream(
  ports: AppPorts,
  input: ChatInput,
): AsyncGenerator<
  | { type: "meta"; citations: Citation[]; model: string; usedVehicleProfile: boolean }
  | { type: "token"; content: string }
  | { type: "done"; confidence: number; markdown: string }
> {
  const ctx = await prepareChatContext(ports, input);
  yield {
    type: "meta",
    citations: ctx.citations,
    model: ctx.model,
    usedVehicleProfile: Boolean(ctx.profile),
  };

  if (ports.config.requireRag && ctx.citations.length === 0) {
    const markdown =
      ctx.locale === "sr"
        ? "## Rezime\nNemam dovoljno izvora. Neću nagađati.\n\n## Confidence\n0.05"
        : "## Summary\nInsufficient sources. I will not guess.\n\n## Confidence\n0.05";
    yield { type: "token", content: markdown };
    yield { type: "done", confidence: 0.05, markdown };
    return;
  }

  let markdown = "";
  for await (const token of ports.llm.chatStream(ctx.messages, {
    model: ctx.model,
    temperature: 0.15,
  })) {
    markdown += token;
    yield { type: "token", content: token };
  }

  const confidence = parseConfidence(markdown, ctx.retrievalScores);
  await ports.chatAudit.save({
    userId: input.userId,
    vehicleId: input.vehicleId,
    locale: ctx.locale,
    question: input.question,
    answerMarkdown: markdown,
    confidence,
    sources: ctx.citations,
    model: ctx.model,
  });
  yield { type: "done", confidence, markdown };
}
