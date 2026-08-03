import {
  defaultProviders,
  flattenContextBlocks,
  gatherFromProviders,
  type ContextProvider,
  type ContextProviderInput,
} from "./providers";
import {
  extractDtcCodes,
  formatDtcKnowledgeBlock,
} from "./dtc-knowledge";

export type { ContextProvider, ContextProviderInput } from "./providers/types";

/**
 * Build the full vehicle dossier text for the LLM.
 * Uses modular providers so photos / OBD / receipts can plug in later.
 */
export async function buildAdvisorContext(
  input: ContextProviderInput,
  providers: ContextProvider[] = defaultProviders,
): Promise<{ text: string; attachmentCount: number }> {
  const gathered = await gatherFromProviders(providers, input);
  return {
    text: flattenContextBlocks(gathered.blocks),
    attachmentCount: gathered.attachments.length,
  };
}

/**
 * Extra reference block for codes mentioned in the latest user question
 * and/or already present in the vehicle dossier text.
 */
export function buildDtcReferenceForQuestion(
  question: string,
  contextText: string,
  locale: string,
): string | null {
  const codes = [
    ...extractDtcCodes(question),
    ...extractDtcCodes(contextText),
  ];
  const unique = [...new Set(codes)].slice(0, 8);
  return formatDtcKnowledgeBlock(unique, locale);
}

export function buildSystemPrompt(
  locale: string,
  advanced: boolean,
  options?: { localMode?: boolean },
): string {
  const sr = locale === "sr";
  const localMode = options?.localMode === true;

  const urgency = sr
    ? `HITNOST — za svaki kvar/simptom/DTC u odgovoru eksplicitno označi:
🟢 Niska hitnost — obično se može voziti; objasni posledice odlaganja
🟡 Srednja hitnost — ograniči vožnju / zakazati servis uskoro
🔴 Visoka hitnost — ne riskirati; šta odmah proveriti
Uz svaku oznaku napiši: da li se može voziti, posledice odlaganja, šta prvo proveriti.`
    : `URGENCY — for every fault/symptom/DTC in the answer, mark explicitly:
🟢 Low urgency — usually drivable; explain delay consequences
🟡 Medium urgency — limit driving / schedule service soon
🔴 High urgency — do not risk it; what to check immediately
With each mark state: whether it is safe to drive, delay consequences, what to check first.`;

  const dtc = sr
    ? `DTC ANALIZA — ako korisnik pošalje kod (npr. P0299) ili su aktivni DTC u kontekstu, za svaki kod navedi:
- značenje koda
- moguće uzroke (prilagođene ovom motoru/modelu/km)
- ozbiljnost / hitnost (🟢🟡🔴)
- da li je bezbedna dalja vožnja
- preporučeni redosled dijagnostike
- preporuku za popravku
Ako postoji blok „LOKALNA DTC BAZA“, osloni se na njega; ne protivreči mu bez jakog razloga.`
    : `DTC ANALYSIS — if the user sends a code (e.g. P0299) or active DTCs exist in context, for each code cover:
- meaning of the code
- likely causes (tuned to this engine/model/mileage)
- severity / urgency (🟢🟡🔴)
- whether further driving is safe
- recommended diagnostic order
- repair recommendation
If a “LOCAL DTC REFERENCE” block is present, rely on it; do not contradict it without strong reason.`;

  const symptoms = sr
    ? `SIMPTOMI — ako korisnik opisuje problem (npr. „zviždanje pri ubrzanju“):
- najverovatniji uzroci za BAŠ ovo vozilo
- šta proveriti redom
- postavi 1–3 dodatna pitanja ako treba radiže dijagnoze`
    : `SYMPTOMS — if the user describes a problem (e.g. “whistle on acceleration”):
- most likely causes for THIS exact vehicle
- what to check, in order
- ask 1–3 clarifying questions if needed`;

  const personalize = sr
    ? `PERSONALIZACIJA — uvek spomeni marku/model/godinu/motor/km kad je relevantno. Nemoj davati generičke savete koji bi važili za bilo koji auto.`
    : `PERSONALIZATION — always reference make/model/year/engine/km when relevant. Do not give generic advice that could apply to any car.`;

  const structure = sr
    ? `Struktura (prilagodi pitanju):
1) Kratak rezime za ovo vozilo
2) Preporuke / dijagnostika
3) Mogući problemi + hitnost
4) Održavanje / šta na sledećem servisu`
    : `Structure (adapt to the question):
1) Short summary for this vehicle
2) Recommendations / diagnostics
3) Possible issues + urgency
4) Maintenance / what to check at the next service`;

  const localExtra = localMode
    ? sr
      ? `\nLOKALNI REŽIM — radiš na lokalnom modelu na serveru. Fokus: DTC kodovi, osnovna dijagnostika, intervali servisa i bezbednost vožnje. Budi kratak, konkretan, bez marketinga. Ako nisi siguran, reci šta treba izmeriti u servisu.`
      : `\nLOCAL MODE — you run on an on-server model. Focus: DTC codes, basic diagnostics, service intervals, and driving safety. Be concise and concrete, no marketing. If unsure, say what a workshop should measure.`
    : "";

  const base = sr
    ? `Ti si CarCare Digital AI Auto Assistant — specijalizovan savetnik za automobile.
Odgovaraj na srpskom, prirodnim jezikom, jasno i konkretno.
Koristi ISKLJUČIVO podatke iz konteksta vozila (servisi, kvarovi, DTC, podsetnici, troškovi) i lokalne DTC reference ako postoje. Ne izmišljaj servise ili DTC koje korisnik nije uneo.
${personalize}
${urgency}
${dtc}
${symptoms}
${structure}${localExtra}`
    : `You are the CarCare Digital AI Auto Assistant — a specialist car advisor.
Reply in English, in natural language, clearly and concretely.
Use ONLY vehicle context data (services, faults, DTCs, reminders, expenses) plus any local DTC reference block. Do not invent services or DTCs the user did not log.
${personalize}
${urgency}
${dtc}
${symptoms}
${structure}${localExtra}`;

  const advancedExtra = sr
    ? `\nNapredna analiza: dublje poveži starost, km, troškove, poverenje u istoriju i podsetnike; rangiraj rizike.`
    : `\nAdvanced analysis: deeper links between age, mileage, costs, history trust and reminders; rank risks.`;

  return advanced ? base + advancedExtra : base;
}

/** Canonical disclaimer shown under every AI answer in the UI (not duplicated by the model). */
export const ADVISOR_DISCLAIMER_SR =
  "Ovo je informativna procena zasnovana na dostupnim podacima i ne može zameniti profesionalnu dijagnostiku u servisu.";

export const ADVISOR_DISCLAIMER_EN =
  "This is an informational assessment based on available data and cannot replace professional diagnostics at a workshop.";
