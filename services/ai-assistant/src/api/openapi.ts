import type { FastifyInstance } from "fastify";

export async function registerOpenApi(app: FastifyInstance) {
  await app.register(import("@fastify/swagger"), {
    openapi: {
      info: {
        title: "CarCare AI Assistant API",
        description:
          "Production RAG automotive assistant — Ollama, pgvector, Redis. Always retrieves before answering.",
        version: "1.0.0",
      },
      servers: [{ url: "/" }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
      security: [{ bearerAuth: [] }],
      tags: [
        { name: "health" },
        { name: "chat" },
        { name: "search" },
        { name: "embeddings" },
        { name: "documents" },
        { name: "vehicle" },
        { name: "dtc" },
        { name: "maintenance" },
      ],
    },
  });

  await app.register(import("@fastify/swagger-ui"), {
    routePrefix: "/docs",
    uiConfig: { docExpansion: "list", deepLinking: true },
  });
}
