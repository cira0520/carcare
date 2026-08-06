/** Inquiry types for the public contact form (shared client + server). */
export const CONTACT_TOPICS = [
  "general",
  "service",
  "partnership",
  "billing",
  "privacy",
  "press",
  "other",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

/** English labels used in the office notification email subject/body. */
export const CONTACT_TOPIC_LABELS: Record<ContactTopic, string> = {
  general: "General inquiry",
  service: "Service issue",
  partnership: "Business partnership",
  billing: "Billing",
  privacy: "Privacy",
  press: "Press / media",
  other: "Other",
};
