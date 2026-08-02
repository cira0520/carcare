import type { ChannelProvider } from "./types";

/** Viber Business Messages API stub. */
export const viberChannel: ChannelProvider = {
  channel: "viber",
  providerId: "viber_business",
  isConfigured() {
    return Boolean(process.env.VIBER_AUTH_TOKEN?.trim());
  },
  async send(input) {
    if (!this.isConfigured()) {
      console.info(
        "[viber:stub]",
        JSON.stringify({ to: input.to, body: input.body.slice(0, 200) }),
      );
      return {
        ok: true,
        provider: this.providerId,
        skipped: true,
        providerMessageId: `stub-vb-${Date.now()}`,
      };
    }

    const token = process.env.VIBER_AUTH_TOKEN!.trim();
    try {
      const res = await fetch("https://chatapi.viber.com/pa/send_message", {
        method: "POST",
        headers: {
          "X-Viber-Auth-Token": token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiver: input.to,
          type: "text",
          text: input.body,
          sender: {
            name: process.env.VIBER_SENDER_NAME?.trim() || "CarCare",
          },
        }),
      });
      const data = (await res.json()) as {
        status?: number;
        message_token?: number;
        status_message?: string;
      };
      if (!res.ok || (data.status != null && data.status !== 0)) {
        return {
          ok: false,
          provider: this.providerId,
          error: data.status_message || `HTTP ${res.status}`,
        };
      }
      return {
        ok: true,
        provider: this.providerId,
        providerMessageId: String(data.message_token ?? ""),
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
