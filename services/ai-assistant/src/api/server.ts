import Fastify from "fastify";
import cors from "@fastify/cors";
import multipart from "@fastify/multipart";
import rateLimit from "@fastify/rate-limit";
import type { AppPorts } from "../domain/ports/index.js";
import { registerOpenApi } from "./openapi.js";
import { authPlugin } from "./middleware/auth.js";
import { routesPlugin } from "./routes/index.js";

export async function buildServer(ports: AppPorts) {
  const app = Fastify({
    logger: false,
    requestIdHeader: "x-request-id",
    genReqId: () => crypto.randomUUID(),
  });

  app.addHook("onRequest", async (req) => {
    ports.logger.info(
      { reqId: req.id, method: req.method, url: req.url },
      "request",
    );
  });

  app.addHook("onResponse", async (req, reply) => {
    ports.logger.info(
      { reqId: req.id, statusCode: reply.statusCode, method: req.method, url: req.url },
      "response",
    );
  });

  await app.register(cors, { origin: true });
  await app.register(multipart, {
    limits: { fileSize: 25 * 1024 * 1024 },
  });
  await app.register(rateLimit, {
    max: ports.config.RATE_LIMIT_MAX,
    timeWindow: ports.config.RATE_LIMIT_WINDOW_MS,
    redis: undefined,
    keyGenerator: (req) => {
      const auth = req.headers.authorization;
      if (auth?.startsWith("Bearer ")) return `jwt:${auth.slice(7, 32)}`;
      return req.ip;
    },
  });

  await registerOpenApi(app);
  await app.register(authPlugin, { ports });
  await app.register(routesPlugin, { ports });

  return app;
}
