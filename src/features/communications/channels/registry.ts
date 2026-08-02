import type { CommChannel } from "@/lib/db/schema/communications";
import type { ChannelProvider } from "./types";
import { emailChannel } from "./email";
import { whatsappChannel } from "./whatsapp";
import { viberChannel } from "./viber";
import { pushChannel } from "./push";
import { smsChannel } from "./sms";

const PROVIDERS: ChannelProvider[] = [
  emailChannel,
  whatsappChannel,
  viberChannel,
  pushChannel,
  smsChannel,
];

const byChannel = new Map<CommChannel, ChannelProvider>(
  PROVIDERS.map((p) => [p.channel, p]),
);

export function getChannelProvider(
  channel: CommChannel,
): ChannelProvider | undefined {
  return byChannel.get(channel);
}

export function listChannelProviders(): ChannelProvider[] {
  return [...PROVIDERS];
}

export function registerChannelProvider(provider: ChannelProvider): void {
  byChannel.set(provider.channel, provider);
  const idx = PROVIDERS.findIndex((p) => p.channel === provider.channel);
  if (idx >= 0) PROVIDERS[idx] = provider;
  else PROVIDERS.push(provider);
}
