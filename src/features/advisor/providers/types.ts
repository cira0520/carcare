/**
 * Extensible context providers for AI Auto Assistant.
 * Add new providers (photos, OBD logs, receipts, voice) without rewriting the chat pipeline.
 */

export type ContextBlock = {
  id: string;
  title: string;
  body: string;
};

/** Future multimodal hooks — ignored by text LLM today, ready for later. */
export type ContextAttachment =
  | { type: "image"; id: string; label: string; url: string }
  | { type: "obd_log"; id: string; label: string; content: string }
  | { type: "receipt"; id: string; label: string; url: string }
  | { type: "audio"; id: string; label: string; url: string };

export type GatheredContext = {
  blocks: ContextBlock[];
  attachments: ContextAttachment[];
};

export type ContextProviderInput = {
  userId: string;
  vehicleId: string;
  locale: string;
  advanced: boolean;
};

export interface ContextProvider {
  id: string;
  /** Collect a text block for the LLM dossier (return null to skip). */
  collect(input: ContextProviderInput): Promise<ContextBlock | null>;
  /** Optional future attachments (photos, OBD, etc.). */
  collectAttachments?(
    input: ContextProviderInput,
  ): Promise<ContextAttachment[]>;
}

export async function gatherFromProviders(
  providers: ContextProvider[],
  input: ContextProviderInput,
): Promise<GatheredContext> {
  const blocks: ContextBlock[] = [];
  const attachments: ContextAttachment[] = [];

  for (const provider of providers) {
    const block = await provider.collect(input);
    if (block) blocks.push(block);
    if (provider.collectAttachments) {
      const extra = await provider.collectAttachments(input);
      attachments.push(...extra);
    }
  }

  return { blocks, attachments };
}

export function flattenContextBlocks(blocks: ContextBlock[]): string {
  return blocks
    .map((b) => `## ${b.title}\n${b.body}`)
    .join("\n\n");
}
