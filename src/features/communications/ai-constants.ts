export const COMM_AI_TONES = [
  "professional",
  "friendly",
  "formal",
  "shorten",
] as const;
export type CommAiTone = (typeof COMM_AI_TONES)[number];

export const COMM_TRANSLATE_LANGS = [
  "sr",
  "en",
  "de",
  "fr",
  "it",
  "es",
  "hr",
  "bs",
  "me",
  "ro",
  "hu",
] as const;
export type CommTranslateLang = (typeof COMM_TRANSLATE_LANGS)[number];
