import type { ChannelProvider } from "./types";

/**
 * WhatsApp Business API stub.
 * Configure WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID later.
 */
export const whatsappChannel: ChannelProvider = {
  channel: "whatsapp",
  providerId: "whatsapp_business",
  isConfigured() {
    return Boolean(
      process.env.WHATSAPP_ACCESS_TOKEN?.trim() &&
        process.env.WHATSAPP_PHONE_NUMBER_ID?.trim(),
    );
  },
  async send(input) {
    if (!this.isConfigured()) {
      console.info(
        "[whatsapp:stub]",
        JSON.stringify({ to: input.to, body: input.body.slice(0, 200) }),
      );
      return {
        ok: true,
        provider: this.providerId,
        skipped: true,
        providerMessageId: `stub-wa-${Date.now()}`,
      };
    }

    const token = process.env.WHATSAPP_ACCESS_TOKEN!.trim();
    const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID!.trim();
    try {
      const res = await fetch(
        `https://graph.facebook.com/v19.0/${phoneId}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: input.to.replace(/\D/g, ""),
            type: "text",
            text: { body: input.body },
          }),
        },
      );
      const data = (await res.json()) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string };
      };
      if (!res.ok) {
        return {
          ok: false,
          provider: this.providerId,
          error: data.error?.message || `HTTP ${res.status}`,
        };
      }
      return {
        ok: true,
        provider: this.providerId,
        providerMessageId: data.messages?.[0]?.id,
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
