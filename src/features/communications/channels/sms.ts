import type { ChannelProvider } from "./types";

/** Twilio SMS stub — future channel. */
export const smsChannel: ChannelProvider = {
  channel: "sms",
  providerId: "twilio",
  isConfigured() {
    return Boolean(
      process.env.TWILIO_ACCOUNT_SID?.trim() &&
        process.env.TWILIO_AUTH_TOKEN?.trim() &&
        process.env.TWILIO_FROM_NUMBER?.trim(),
    );
  },
  async send(input) {
    if (!this.isConfigured()) {
      console.info(
        "[sms:stub]",
        JSON.stringify({ to: input.to, body: input.body.slice(0, 160) }),
      );
      return {
        ok: true,
        provider: this.providerId,
        skipped: true,
        providerMessageId: `stub-sms-${Date.now()}`,
      };
    }

    const sid = process.env.TWILIO_ACCOUNT_SID!.trim();
    const token = process.env.TWILIO_AUTH_TOKEN!.trim();
    const from = process.env.TWILIO_FROM_NUMBER!.trim();
    const auth = Buffer.from(`${sid}:${token}`).toString("base64");

    try {
      const body = new URLSearchParams({
        To: input.to,
        From: from,
        Body: input.body.slice(0, 1600),
      });
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body,
        },
      );
      const data = (await res.json()) as {
        sid?: string;
        message?: string;
        error_message?: string;
      };
      if (!res.ok) {
        return {
          ok: false,
          provider: this.providerId,
          error: data.error_message || data.message || `HTTP ${res.status}`,
        };
      }
      return {
        ok: true,
        provider: this.providerId,
        providerMessageId: data.sid,
      };
    } catch (error) {
      return {
        ok: false,
        provider: this.providerId,
        error: error instanceof Error ? error.message : "send_failed",
      };
    }
  },
};
