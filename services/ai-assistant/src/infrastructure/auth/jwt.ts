import { createRemoteJWKSet, jwtVerify, SignJWT } from "jose";
import type { AuthPort, JwtPayload } from "../../domain/ports/index.js";

export function createJwtAuth(opts: {
  secret: string;
  issuer: string;
  audience: string;
}): AuthPort & { sign(payload: JwtPayload, expiresIn?: string): Promise<string> } {
  const key = new TextEncoder().encode(opts.secret);
  return {
    async verify(token: string): Promise<JwtPayload> {
      const { payload } = await jwtVerify(token, key, {
        issuer: opts.issuer,
        audience: opts.audience,
      });
      if (!payload.sub || typeof payload.sub !== "string") {
        throw new Error("Invalid token: missing sub");
      }
      return {
        sub: payload.sub,
        email: typeof payload.email === "string" ? payload.email : undefined,
        plan: typeof payload.plan === "string" ? payload.plan : undefined,
      };
    },
    async sign(payload, expiresIn = "1h") {
      return new SignJWT({
        email: payload.email,
        plan: payload.plan,
      })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(payload.sub)
        .setIssuer(opts.issuer)
        .setAudience(opts.audience)
        .setIssuedAt()
        .setExpirationTime(expiresIn)
        .sign(key);
    },
  };
}

/** Optional JWKS support for future IdP integration */
export function createJwksAuth(jwksUrl: string, issuer: string, audience: string): AuthPort {
  const jwks = createRemoteJWKSet(new URL(jwksUrl));
  return {
    async verify(token: string): Promise<JwtPayload> {
      const { payload } = await jwtVerify(token, jwks, { issuer, audience });
      if (!payload.sub || typeof payload.sub !== "string") {
        throw new Error("Invalid token: missing sub");
      }
      return { sub: payload.sub };
    },
  };
}
