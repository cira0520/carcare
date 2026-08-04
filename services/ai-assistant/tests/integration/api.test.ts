import { describe, expect, it, beforeAll, afterAll } from "vitest";
import { loadConfig, resetConfigCache } from "../../src/config/env.js";
import { createContainer } from "../../src/infrastructure/di/container.js";
import { buildServer } from "../../src/api/server.js";
import { createJwtAuth } from "../../src/infrastructure/auth/jwt.js";
import { chatOnce } from "../../src/application/chat/chat.js";
import { createInMemoryVehicleProfilePort } from "../../src/infrastructure/repositories/vehicle-profile.js";
import type { RetrievedChunk } from "../../src/domain/entities/types.js";

/**
 * Integration-style tests with stubbed LLM + in-memory ports.
 * Full DB/pgvector tests run in Docker (see docs/AI_ASSISTANT.md).
 */
describe("chat RAG guardrails", () => {
  it("refuses to answer when requireRag and no sources", async () => {
    resetConfigCache();
    process.env.AI_DATABASE_URL = process.env.AI_DATABASE_URL || "postgresql://x:x@localhost:5432/x";
    process.env.AI_JWT_SECRET = "test-secret-key-32chars-minimum!";
    process.env.REQUIRE_RAG = "true";
    const config = loadConfig();

    const container = createContainer(config, { stubLlm: true, memoryCache: true });
    // Override vectors to return no hits
    container.ports.vectors = {
      async upsertChunk() {
        return "chunk-1";
      },
      async semanticSearch(): Promise<RetrievedChunk[]> {
        return [];
      },
    };
    container.ports.chatAudit = { async save() {} };
    container.ports.vehicles = createInMemoryVehicleProfilePort([
      {
        id: "v1",
        userId: "u1",
        vin: "WF0XXX",
        make: "Ford",
        model: "Focus",
        year: 2016,
        engine: "1.5 EcoBoost",
        currentKm: 120000,
        fuel: "petrol",
        transmission: "manual",
        country: "RS",
        serviceHistory: [],
        dtcHistory: [],
      },
    ]);

    const answer = await chatOnce(container.ports, {
      userId: "u1",
      vehicleId: "v1",
      question: "What does P0299 mean?",
      locale: "en",
    });

    expect(answer.confidence).toBeLessThan(0.2);
    expect(answer.markdown.toLowerCase()).toMatch(/insufficient|will not guess|neću nagađati|nemam dovoljno/);
    expect(answer.usedVehicleProfile).toBe(true);
    await container.dispose();
  });
});

describe("http health + auth", () => {
  const secret = "test-secret-key-32chars-minimum!";
  let app: Awaited<ReturnType<typeof buildServer>>;
  let dispose: () => Promise<void>;
  let token: string;

  beforeAll(async () => {
    resetConfigCache();
    process.env.AI_DATABASE_URL = process.env.AI_DATABASE_URL || "postgresql://x:x@localhost:5432/x";
    process.env.AI_JWT_SECRET = secret;
    process.env.REQUIRE_RAG = "true";
    const config = loadConfig();
    const container = createContainer(config, { stubLlm: true, memoryCache: true });
    container.ports.chatAudit = { async save() {} };
    container.ports.vectors = {
      async upsertChunk() {
        return "c";
      },
      async semanticSearch() {
        return [
          {
            chunkId: "c1",
            documentId: "d1",
            documentTitle: "P0299 notes",
            content: "P0299 underboost — check boost leaks first.",
            score: 0.82,
            sourceType: "MARKDOWN",
          },
        ];
      },
    };
    app = await buildServer(container.ports);
    dispose = container.dispose;
    const auth = createJwtAuth({
      secret,
      issuer: config.AI_JWT_ISSUER,
      audience: config.AI_JWT_AUDIENCE,
    });
    token = await auth.sign({ sub: "user-42" });
  });

  afterAll(async () => {
    await app.close();
    await dispose();
  });

  it("GET /health is public", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    expect(res.json().status).toBe("ok");
  });

  it("POST /chat requires jwt", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/chat",
      payload: { question: "hi" },
    });
    expect(res.statusCode).toBe(401);
  });

  it("POST /chat returns markdown + confidence", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/chat",
      headers: { authorization: `Bearer ${token}` },
      payload: { question: "Explain P0299", locale: "en" },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.markdown).toBeTruthy();
    expect(body.confidence).toBeGreaterThan(0);
    expect(body.citations.length).toBeGreaterThan(0);
  });

  it("GET /docs serves swagger ui", async () => {
    const res = await app.inject({ method: "GET", url: "/docs" });
    expect([200, 302]).toContain(res.statusCode);
  });
});
