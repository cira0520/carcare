import { sendEmail } from "@/lib/email/send";
import type { ChannelProvider, ChannelSendInput } from "./types";

export const emailChannel: ChannelProvider = {
  channel: "email",
  providerId: process.env.EMAIL_PROVIDER?.trim() || "resend",
  isConfigured() {
    return Boolean(
      process.env.RESEND_API_KEY?.trim() ||
        process.env.SMTP_HOST?.trim() ||
        process.env.SENDGRID_API_KEY?.trim() ||
        process.env.MAILGUN_API_KEY?.trim() ||
        process.env.AWS_SES_REGION?.trim(),
    );
  },
  async send(input: ChannelSendInput) {
    const subject = input.subject || "CarCare Digital";
    const text = input.body;
    const html =
      input.html ||
      `<pre style="font-family:system-ui,sans-serif;white-space:pre-wrap">${escapeHtml(text)}</pre>`;

    // Prefer Resend path (existing helper). Other providers can be wired later
    // behind EMAIL_PROVIDER without changing hub call sites.
    const result = await sendEmail({
      to: input.to,
      subject,
      text,
      html,
    });

    if (!result.ok) {
      return { ok: false, provider: this.providerId, error: result.error };
    }
    return {
      ok: true,
      provider: this.providerId,
      providerMessageId: result.id,
      skipped: result.skipped,
    };
  },
};

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
