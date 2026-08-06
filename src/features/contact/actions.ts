"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { sendEmail } from "@/lib/email/send";
import { clientIpFromHeaders, rateLimit } from "@/lib/security/rate-limit";

export type ContactActionState = {
  ok: boolean;
  error?: string;
};

const TOPICS = [
  "support",
  "billing",
  "privacy",
  "security",
  "business",
  "other",
] as const;

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  topic: z.enum(TOPICS),
  message: z.string().trim().min(10).max(5000),
});

const OFFICE_EMAIL = "office@carcaredigital.com";

const TOPIC_LABELS: Record<(typeof TOPICS)[number], string> = {
  support: "Support",
  billing: "Billing",
  privacy: "Privacy",
  security: "Security",
  business: "Business",
  other: "Other",
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveContactInbox(): string {
  const fromEnv = process.env.CONTACT_EMAIL?.trim();
  if (fromEnv && fromEnv.includes("@")) return fromEnv;
  return OFFICE_EMAIL;
}

export async function submitContactAction(
  _prev: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  const hdrs = await headers();
  const ip = clientIpFromHeaders(hdrs);

  const limited = rateLimit(`contact:${ip}`, 5, 60 * 60_000);
  if (!limited.ok) {
    return { ok: false, error: "rate_limited" };
  }

  const honeypot = String(formData.get("company") || "").trim();
  if (honeypot) {
    // Bot filled the hidden field — pretend success.
    return { ok: true };
  }

  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { ok: false, error: "validation" };
  }

  const { name, email, topic, message } = parsed.data;
  const topicLabel = TOPIC_LABELS[topic];
  const subject = `[Contact] ${topicLabel} — ${name}`;
  const submittedAt = new Date().toISOString();

  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Topic: ${topicLabel}`,
    `IP: ${ip}`,
    `Submitted: ${submittedAt}`,
    "",
    message,
  ];
  const text = lines.join("\n");
  const html = `
    <div style="font-family:system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.5;color:#111">
      <p><strong>Name:</strong> ${escapeHtml(name)}</p>
      <p><strong>Email:</strong> <a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></p>
      <p><strong>Topic:</strong> ${escapeHtml(topicLabel)}</p>
      <p><strong>Submitted:</strong> ${escapeHtml(submittedAt)}</p>
      <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0" />
      <p style="white-space:pre-wrap">${escapeHtml(message)}</p>
    </div>
  `.trim();

  const result = await sendEmail({
    to: resolveContactInbox(),
    replyTo: email,
    subject,
    text,
    html,
  });

  if (!result.ok) {
    console.error("[contact] email failed", result.error);
    return { ok: false, error: "send_failed" };
  }

  return { ok: true };
}
