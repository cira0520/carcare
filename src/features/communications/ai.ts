import {
  chatCompletion,
  OpenAiConfigError,
  OpenAiRequestError,
} from "@/features/advisor/openai";
import {
  type CommAiTone,
  type CommTranslateLang,
} from "./ai-constants";

export type { CommAiTone, CommTranslateLang };
export { COMM_AI_TONES, COMM_TRANSLATE_LANGS } from "./ai-constants";

const LANG_NAMES: Record<CommTranslateLang, string> = {
  sr: "Serbian",
  en: "English",
  de: "German",
  fr: "French",
  it: "Italian",
  es: "Spanish",
  hr: "Croatian",
  bs: "Bosnian",
  me: "Montenegrin",
  ro: "Romanian",
  hu: "Hungarian",
};

export type CommAiResult =
  | { ok: true; text: string }
  | { ok: false; error: string };

export async function generateCommMessage(input: {
  prompt: string;
  tone?: CommAiTone;
  locale?: string;
  context?: string;
}): Promise<CommAiResult> {
  const tone = input.tone || "professional";
  const locale = input.locale || "sr";
  const system = `You write short customer messages for an auto workshop / garage.
Tone: ${tone}.
Language: ${locale === "sr" ? "Serbian (Latin)" : locale === "de" ? "German" : "English"}.
Keep placeholders like {{ime}}, {{marka}}, {{model}}, {{naziv_servisa}} when useful.
Return ONLY the message body, no markdown fences.`;

  try {
    const text = await chatCompletion([
      { role: "system", content: system },
      {
        role: "user",
        content: [
          input.context ? `Context:\n${input.context}\n` : "",
          `Request:\n${input.prompt}`,
        ].join("\n"),
      },
    ]);
    return { ok: true, text };
  } catch (error) {
    if (error instanceof OpenAiConfigError) {
      return { ok: false, error: "openai_config" };
    }
    if (error instanceof OpenAiRequestError) {
      return { ok: false, error: "openai_request" };
    }
    return { ok: false, error: "server" };
  }
}

export async function translateCommMessage(input: {
  text: string;
  targetLang: CommTranslateLang;
}): Promise<CommAiResult> {
  const langName = LANG_NAMES[input.targetLang] || input.targetLang;
  try {
    const text = await chatCompletion([
      {
        role: "system",
        content: `Translate the workshop customer message into ${langName}. Keep {{placeholder}} tokens unchanged. Return only the translation.`,
      },
      { role: "user", content: input.text },
    ]);
    return { ok: true, text };
  } catch (error) {
    if (error instanceof OpenAiConfigError) {
      return { ok: false, error: "openai_config" };
    }
    if (error instanceof OpenAiRequestError) {
      return { ok: false, error: "openai_request" };
    }
    return { ok: false, error: "server" };
  }
}

export async function rewriteCommMessage(input: {
  text: string;
  tone: CommAiTone;
  locale?: string;
}): Promise<CommAiResult> {
  return generateCommMessage({
    prompt: `Rewrite this message with tone "${input.tone}":\n\n${input.text}`,
    tone: input.tone,
    locale: input.locale,
  });
}
