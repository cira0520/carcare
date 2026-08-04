import type { PrismaClient } from "@prisma/client";
import type { ChatAuditPort } from "../../domain/ports/index.js";

export function createChatAuditRepository(prisma: PrismaClient): ChatAuditPort {
  return {
    async save(input) {
      await prisma.chatTurn.create({
        data: {
          userId: input.userId,
          vehicleId: input.vehicleId ?? null,
          locale: input.locale,
          question: input.question,
          answerMarkdown: input.answerMarkdown,
          confidence: input.confidence,
          sourcesJson: input.sources as object,
          model: input.model,
        },
      });
    },
  };
}
