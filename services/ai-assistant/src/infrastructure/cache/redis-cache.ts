import { Redis } from "ioredis";
import type { CachePort } from "../../domain/ports/index.js";

export function createRedisCache(
  redisUrl: string,
  defaultTtlSeconds: number,
): CachePort & { client: Redis; quit: () => Promise<void> } {
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: 2,
    lazyConnect: true,
  });

  return {
    client,
    async get<T>(key: string): Promise<T | null> {
      try {
        if (client.status !== "ready") await client.connect().catch(() => undefined);
        const raw = await client.get(key);
        if (!raw) return null;
        return JSON.parse(raw) as T;
      } catch {
        return null;
      }
    },
    async set(key, value, ttlSeconds = defaultTtlSeconds) {
      try {
        if (client.status !== "ready") await client.connect().catch(() => undefined);
        await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
      } catch {
        // cache is best-effort
      }
    },
    async del(key) {
      try {
        if (client.status !== "ready") await client.connect().catch(() => undefined);
        await client.del(key);
      } catch {
        // ignore
      }
    },
    async quit() {
      try {
        await client.quit();
      } catch {
        client.disconnect();
      }
    },
  };
}

/** In-memory cache for unit tests / Redis-less local runs */
export function createMemoryCache(defaultTtlSeconds = 60): CachePort {
  const store = new Map<string, { exp: number; value: string }>();
  return {
    async get<T>(key: string) {
      const hit = store.get(key);
      if (!hit) return null;
      if (Date.now() > hit.exp) {
        store.delete(key);
        return null;
      }
      return JSON.parse(hit.value) as T;
    },
    async set(key, value, ttlSeconds = defaultTtlSeconds) {
      store.set(key, {
        exp: Date.now() + ttlSeconds * 1000,
        value: JSON.stringify(value),
      });
    },
    async del(key) {
      store.delete(key);
    },
  };
}
