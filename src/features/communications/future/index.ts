/**
 * Future Communication Hub modules (stubs):
 * - WhatsApp chatbot
 * - AI auto-replies
 * - Voice / video messages
 * - Marketing campaigns & newsletters
 * - Satisfaction surveys
 * - Online booking links in messages
 * - Two-way inbound webhooks
 * - Photo / document / quote sharing
 * - E-approval & digital signature
 * - Open/read tracking analytics
 */

export const FUTURE_COMM_MODULES = [
  "whatsapp_chatbot",
  "ai_auto_replies",
  "voice_messages",
  "video_messages",
  "marketing_campaigns",
  "newsletter",
  "satisfaction_surveys",
  "online_booking",
  "two_way_messaging",
  "media_sharing",
  "e_approval",
  "digital_signature",
  "read_tracking",
  "comm_analytics",
] as const;

export type FutureCommModule = (typeof FUTURE_COMM_MODULES)[number];
