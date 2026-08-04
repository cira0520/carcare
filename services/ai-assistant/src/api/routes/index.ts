import type { FastifyPluginAsync } from "fastify";
import type { AppPorts } from "../../domain/ports/index.js";
import { chatOnce, chatStream } from "../../application/chat/chat.js";
import { semanticSearch } from "../../application/search/semantic-search.js";
import { createEmbeddings } from "../../application/embeddings/create-embeddings.js";
import { ingestDocument } from "../../application/ingest/ingest-document.js";
import { requireUser } from "../middleware/auth.js";

export const routesPlugin: FastifyPluginAsync<{ ports: AppPorts }> = async (app, opts) => {
  const { ports } = opts;

  app.get(
    "/health",
    {
      schema: {
        tags: ["health"],
        security: [],
        response: {
          200: {
            type: "object",
            properties: {
              status: { type: "string" },
              service: { type: "string" },
              time: { type: "string" },
            },
          },
        },
      },
    },
    async () => ({
      status: "ok",
      service: "ai-assistant",
      time: new Date().toISOString(),
    }),
  );

  app.get(
    "/health/ready",
    {
      schema: {
        tags: ["health"],
        security: [],
      },
    },
    async (_req, reply) => {
      try {
        // lightweight readiness: prisma + optional redis ping via cache set
        await ports.cache.set("health:ping", { t: Date.now() }, 10);
        return { status: "ready" };
      } catch (err) {
        ports.logger.error({ err }, "readiness failed");
        return reply.code(503).send({ status: "not_ready" });
      }
    },
  );

  app.post(
    "/chat",
    {
      schema: {
        tags: ["chat"],
        body: {
          type: "object",
          required: ["question"],
          properties: {
            question: { type: "string" },
            vehicleId: { type: "string" },
            locale: { type: "string" },
            model: { type: "string", description: "qwen3:8b | gemma3:4b | llama3.1:8b …" },
            stream: { type: "boolean", default: false },
          },
        },
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      const body = request.body as {
        question: string;
        vehicleId?: string;
        locale?: string;
        model?: string;
        stream?: boolean;
      };

      if (body.stream) {
        reply.hijack();
        reply.raw.writeHead(200, {
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache, no-transform",
          Connection: "keep-alive",
        });

        try {
          for await (const event of chatStream(ports, {
            userId: user.id,
            question: body.question,
            vehicleId: body.vehicleId,
            locale: body.locale,
            model: body.model,
            stream: true,
          })) {
            reply.raw.write(`data: ${JSON.stringify(event)}\n\n`);
          }
          reply.raw.write("data: {\"type\":\"close\"}\n\n");
          reply.raw.end();
        } catch (err) {
          ports.logger.error({ err }, "chat stream failed");
          reply.raw.write(
            `data: ${JSON.stringify({ type: "error", message: (err as Error).message })}\n\n`,
          );
          reply.raw.end();
        }
        return;
      }

      try {
        const answer = await chatOnce(ports, {
          userId: user.id,
          question: body.question,
          vehicleId: body.vehicleId,
          locale: body.locale,
          model: body.model,
        });
        return answer;
      } catch (err) {
        ports.logger.error({ err }, "chat failed");
        return reply.code(400).send({ error: "chat_failed", message: (err as Error).message });
      }
    },
  );

  app.post(
    "/search",
    {
      schema: {
        tags: ["search"],
        body: {
          type: "object",
          required: ["query"],
          properties: {
            query: { type: "string" },
            topK: { type: "number" },
            minScore: { type: "number" },
            language: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      try {
        const body = request.body as {
          query: string;
          topK?: number;
          minScore?: number;
          language?: string;
        };
        return await semanticSearch(ports, body);
      } catch (err) {
        return reply.code(400).send({ error: "search_failed", message: (err as Error).message });
      }
    },
  );

  app.post(
    "/embeddings",
    {
      schema: {
        tags: ["embeddings"],
        body: {
          type: "object",
          required: ["texts"],
          properties: {
            texts: { type: "array", items: { type: "string" } },
            model: { type: "string" },
          },
        },
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      try {
        const body = request.body as { texts: string[]; model?: string };
        return await createEmbeddings(ports, body.texts, body.model);
      } catch (err) {
        return reply
          .code(400)
          .send({ error: "embeddings_failed", message: (err as Error).message });
      }
    },
  );

  app.post(
    "/documents",
    {
      schema: {
        tags: ["documents"],
        consumes: ["multipart/form-data"],
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      try {
        const file = await request.file();
        if (!file) {
          return reply.code(400).send({ error: "file_required" });
        }
        const buffer = await file.toBuffer();
        const fields = file.fields as Record<
          string,
          { value?: string } | undefined
        >;
        const title = fields.title?.value;
        const language = fields.language?.value;
        const result = await ingestDocument(ports, {
          title,
          fileName: file.filename,
          mimeType: file.mimetype,
          language,
          buffer,
          metadata: { uploadedBy: user.id },
        });
        return reply.code(202).send({
          status: "ingested",
          ...result,
        });
      } catch (err) {
        ports.logger.error({ err }, "document ingest failed");
        return reply
          .code(400)
          .send({ error: "ingest_failed", message: (err as Error).message });
      }
    },
  );

  app.get(
    "/vehicle/:vin",
    {
      schema: {
        tags: ["vehicle"],
        params: {
          type: "object",
          required: ["vin"],
          properties: { vin: { type: "string" } },
        },
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      const { vin } = request.params as { vin: string };
      const profile = await ports.vehicles.getByVin(vin);
      const prefix = await ports.automotive.findByVinPrefix(vin);
      if (!profile && !prefix) {
        return reply.code(404).send({ error: "vehicle_not_found" });
      }
      return {
        profile:
          profile && profile.userId === user.id
            ? profile
            : profile
              ? { ...profile, serviceHistory: [], dtcHistory: [] }
              : null,
        vinDecode: prefix,
      };
    },
  );

  app.get(
    "/dtc/:code",
    {
      schema: {
        tags: ["dtc"],
        params: {
          type: "object",
          required: ["code"],
          properties: { code: { type: "string" } },
        },
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      const { code } = request.params as { code: string };
      const cacheKey = `dtc:${code.toUpperCase()}`;
      const cached = await ports.cache.get(cacheKey);
      if (cached) return cached;
      const dtc = await ports.automotive.getDtcByCode(code);
      if (!dtc) return reply.code(404).send({ error: "dtc_not_found" });
      await ports.cache.set(cacheKey, dtc, ports.config.CACHE_TTL_SECONDS);
      return dtc;
    },
  );

  app.get(
    "/maintenance",
    {
      schema: {
        tags: ["maintenance"],
        querystring: {
          type: "object",
          properties: {
            make: { type: "string" },
            model: { type: "string" },
            year: { type: "number" },
            engineCode: { type: "string" },
            locale: { type: "string" },
            limit: { type: "number" },
          },
        },
      },
    },
    async (request, reply) => {
      const user = requireUser(request, reply);
      if (!user) return;
      const q = request.query as {
        make?: string;
        model?: string;
        year?: number;
        engineCode?: string;
        locale?: string;
        limit?: number;
      };
      const items = await ports.automotive.listMaintenance(q);
      return { items };
    },
  );
};
