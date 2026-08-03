import fp from "fastify-plugin";
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import type { AppPorts } from "../../domain/ports/index.js";

export type AuthedRequest = FastifyRequest & {
  user: { id: string; email?: string; plan?: string };
};

const authPluginImpl: FastifyPluginAsync<{ ports: AppPorts }> = async (app, opts) => {
  app.decorateRequest("user", null);

  app.addHook("onRequest", async (request, reply) => {
    const path = request.url.split("?")[0] || "";
    if (
      path.startsWith("/health") ||
      path.startsWith("/docs") ||
      path.startsWith("/documentation") ||
      path === "/openapi.json"
    ) {
      return;
    }

    const header = request.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      return reply.code(401).send({ error: "unauthorized", message: "Missing Bearer token" });
    }
    try {
      const payload = await opts.ports.auth.verify(header.slice(7));
      (request as AuthedRequest).user = {
        id: payload.sub,
        email: payload.email,
        plan: payload.plan,
      };
    } catch (err) {
      opts.ports.logger.warn({ err }, "jwt verify failed");
      return reply.code(401).send({ error: "unauthorized", message: "Invalid token" });
    }
  });
};

/** Break Fastify encapsulation so JWT decoration applies to all routes. */
export const authPlugin = fp(authPluginImpl, { name: "carcare-ai-auth" });

export function requireUser(request: FastifyRequest, reply: FastifyReply) {
  const user = (request as AuthedRequest).user;
  if (!user?.id) {
    reply.code(401).send({ error: "unauthorized" });
    return null;
  }
  return user;
}
