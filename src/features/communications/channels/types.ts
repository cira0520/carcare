import type { CommChannel } from "@/lib/db/schema/communications";

export type ChannelSendInput = {
  to: string;
  subject?: string | null;
  body: string;
  html?: string;
  meta?: Record<string, unknown>;
};

export type ChannelSendResult =
  | {
      ok: true;
      provider: string;
      providerMessageId?: string;
      skipped?: boolean;
    }
  | {
      ok: false;
      provider: string;
      error: string;
      retryable?: boolean;
    };

export type ChannelProvider = {
  channel: CommChannel;
  /** Human-readable provider id (resend, twilio, meta, stub, …) */
  providerId: string;
  isConfigured(): boolean;
  send(input: ChannelSendInput): Promise<ChannelSendResult>;
};
