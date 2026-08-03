import type { Vehicle } from "@/lib/db/schema";
import {
  chatCompletion,
  OpenAiConfigError,
  OpenAiRequestError,
} from "@/features/advisor/openai";
import type { ScoreReason } from "./scoring";

export type ListingCopyInput = {
  vehicle: Pick<
    Vehicle,
    "make" | "model" | "year" | "engine" | "fuel" | "transmission" | "currentKm"
  >;
  score: number;
  reasons: ScoreReason[];
  serviceSummary: string;
  locale?: string;
};

export type BuyerAskInput = {
  question: string;
  locale?: string;
  listing: {
    title: string;
    make: string;
    model: string;
    year: number;
    engine: string | null;
    mileageKm: number;
    priceAmount: string;
    currency: string;
    vehicleScore: number | null;
    verifiedBadge: boolean;
  };
  scoreReasons?: ScoreReason[];
  serviceSummary?: string;
  dtcSummary?: string;
  knownIssues?: string;
};

/** Abstraction so DeepSeek / OpenAI / Ollama can be swapped via AI config. */
export type MarketplaceAiProvider = {
  generateListingDescription(input: ListingCopyInput): Promise<string>;
  answerBuyerQuestion(input: BuyerAskInput): Promise<string>;
};

function fallbackListingCopy(input: ListingCopyInput): string {
  const sr = input.locale === "sr";
  const v = input.vehicle;
  if (sr) {
    return [
      `${v.make} ${v.model} ${v.year}${v.engine ? ` · ${v.engine}` : ""}`,
      `Kilometraža: ${v.currentKm.toLocaleString("sr-RS")} km · ${v.fuel} · ${v.transmission}`,
      `CarCare ocena: ${input.score}/100`,
      "",
      "Vozilo se prodaje sa digitalnom istorijom u CarCare Digital — servisi, dokumenta i dijagnostika na jednom mestu.",
      input.serviceSummary ? `\nPregled servisa:\n${input.serviceSummary}` : "",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `${v.make} ${v.model} ${v.year}${v.engine ? ` · ${v.engine}` : ""}`,
    `Mileage: ${v.currentKm.toLocaleString("en-US")} km · ${v.fuel} · ${v.transmission}`,
    `CarCare score: ${input.score}/100`,
    "",
    "Sold with a digital history in CarCare Digital — services, documents and diagnostics in one place.",
    input.serviceSummary ? `\nService overview:\n${input.serviceSummary}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export async function generateListingDescription(
  input: ListingCopyInput,
): Promise<string> {
  const sr = input.locale === "sr";
  const system = sr
    ? "Ti si copywriter za premium oglase polovnih vozila. Piši poverljivo, konkretno, bez pretjerivanja. Koristi Markdown. Ne izmišljaj servise koji nisu u kontekstu."
    : "You write premium used-vehicle marketplace copy. Be trustworthy and specific. Use Markdown. Never invent services not present in context.";

  const user = [
    sr ? "Napravi profesionalan oglas:" : "Write a professional listing:",
    JSON.stringify({
      vehicle: input.vehicle,
      score: input.score,
      reasons: input.reasons,
      serviceSummary: input.serviceSummary,
    }),
  ].join("\n");

  try {
    return await chatCompletion(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      { temperature: 0.4 },
    );
  } catch (err) {
    if (err instanceof OpenAiConfigError || err instanceof OpenAiRequestError) {
      return fallbackListingCopy(input);
    }
    throw err;
  }
}

export async function answerBuyerQuestion(input: BuyerAskInput): Promise<string> {
  const sr = input.locale === "sr";
  const system = sr
    ? "Ti si kupčev AI savetnik za polovne automobile. Odgovaraj isključivo na osnovu datih podataka o vozilu, oceni, servisu i poznatim problemima. Ako nema podataka, reci šta proveriti. Ne haluciniraj."
    : "You are a buyer AI advisor for used cars. Answer only from the provided vehicle data, score, services and known issues. If data is missing, say what to check. Do not hallucinate.";

  try {
    return await chatCompletion(
      [
        { role: "system", content: system },
        {
          role: "user",
          content: JSON.stringify({
            question: input.question,
            listing: input.listing,
            scoreReasons: input.scoreReasons,
            serviceSummary: input.serviceSummary,
            dtcSummary: input.dtcSummary,
            knownIssues: input.knownIssues,
          }),
        },
      ],
      { temperature: 0.2 },
    );
  } catch (err) {
    if (err instanceof OpenAiConfigError || err instanceof OpenAiRequestError) {
      return sr
        ? "AI trenutno nije dostupan. Proverite CarCare ocenu, servisnu istoriju i aktivne DTC kodove pre kupovine."
        : "AI is temporarily unavailable. Review the CarCare score, service history and active DTCs before buying.";
    }
    throw err;
  }
}

export const defaultMarketplaceAi: MarketplaceAiProvider = {
  generateListingDescription,
  answerBuyerQuestion,
};
