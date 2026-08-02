import type { ChannelProvider } from "./types";

/**
 * Push notifications stub (FCM / APNs / OneSignal).
 */
export const pushChannel: ChannelProvider = {
  channel: "push",
  providerId:
    process.env.PUSH_PROVIDER?.trim() ||
    (process.env.ONE_SIGNAL_API_KEY ? "onesignal" : "fcm"),
  isConfigured() {
    return Boolean(
      process.env.ONE_SIGNAL_API_KEY?.trim() ||
        process.env.FCM_SERVER_KEY?.trim() ||
        process.env.APNS_KEY_ID?.trim(),
    );
  },
  async send(input) {
    if (!this.isConfigured()) {
      console.info(
        "[push:stub]",
        JSON.stringify({ to: input.to, body: input.body.slice(0, 200) }),
      );
      return {
        ok: true,
        provider: this.providerId,
        skipped: true,
        providerMessageId: `stub-push-${Date.now()}`,
      };
    }

    const apiKey = process.env.ONE_SIGNAL_API_KEY?.trim();
    const appId = process.env.ONE_SIGNAL_APP_ID?.trim();
    if (apiKey && appId) {
      try {
        const res = await fetch("https://onesignal.com/api/v1/notifications", {
          method: "POST",
          headers: {
            Authorization: `Basic ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            app_id: appId,
            include_external_user_ids: [input.to],
            headings: { en: input.subject || "CarCare" },
            contents: { en: input.body },
          }),
        });
        const data = (await res.json()) as { id?: string; errors?: unknown };
        if (!res.ok) {
          return {
            ok: false,
            provider: this.providerId,
            error: JSON.stringify(data.errors || res.status),
          };
        }
        return {
          ok: true,
          provider: this.providerId,
          providerMessageId: data.id,
        };
      } catch (error) {
        return {
          ok: false,
          provider: this.providerId,
          error: error instanceof Error ? error.message : "send_failed",
        };
      }
    }

    return {
      ok: false,
      provider: this.providerId,
      error: "push_provider_not_implemented",
    };
  },
};
