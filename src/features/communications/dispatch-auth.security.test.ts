import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * H1 follow-up: dispatchMessage must always be workshop-bound.
 * Public entry points that can trigger send/retry must never allow
 * Workshop A to dispatch Workshop B's message id.
 */

const selectLimit = vi.fn();
const whereChain = {
  limit: (...args: unknown[]) => selectLimit(...args),
};
const fromChain = {
  where: () => whereChain,
};
const selectChain = {
  from: () => fromChain,
};

vi.mock("@/lib/db/client", () => ({
  getDb: async () => ({
    select: () => selectChain,
    update: () => ({
      set: () => ({
        where: () => ({
          returning: async () => [],
        }),
      }),
    }),
    insert: () => ({ values: async () => undefined }),
  }),
}));

vi.mock("@/features/workshop/service/workshops", () => ({
  writeAudit: vi.fn(),
}));

vi.mock("./channels/registry", () => ({
  getChannelProvider: () => null,
}));

vi.mock("./service/settings", () => ({
  getOrCreateCommSettings: async () => ({}),
  getChannelPriority: () => [],
  isWithinQuietHours: () => false,
}));

vi.mock("./service/messages", () => ({
  getCustomerForComm: async () => null,
  resolveRecipientAddress: () => null,
}));

vi.mock("./templates/render", () => ({
  parseChannelList: () => [],
  renderTemplate: (s: string) => s,
}));

vi.mock("./service/templates", () => ({
  findTemplateForTrigger: async () => null,
}));

describe("dispatchMessage workshop binding", () => {
  beforeEach(() => {
    vi.resetModules();
    selectLimit.mockReset();
  });

  it("rejects when message id exists only under another workshop", async () => {
    // Query is AND(id, workshopId) — wrong workshop returns no row.
    selectLimit.mockResolvedValue([]);
    const { dispatchMessage } = await import("./hub");
    await expect(dispatchMessage("ws-a", "msg-from-b")).rejects.toThrow(
      "MESSAGE_NOT_FOUND",
    );
  });

  it("rejects empty workshopId (no id-only dispatch)", async () => {
    const { dispatchMessage } = await import("./hub");
    await expect(dispatchMessage("", "msg-1")).rejects.toThrow(
      "MESSAGE_NOT_FOUND",
    );
    expect(selectLimit).not.toHaveBeenCalled();
  });

  it("rejects empty messageId", async () => {
    const { dispatchMessage } = await import("./hub");
    await expect(dispatchMessage("ws-a", "")).rejects.toThrow(
      "MESSAGE_NOT_FOUND",
    );
  });

  it("requires both workshopId and messageId in the TypeScript signature", async () => {
    const { dispatchMessage } = await import("./hub");
    // Runtime arity guard: single-arg call must not succeed.
    await expect(
      // @ts-expect-error — id-only dispatch is intentionally invalid
      dispatchMessage("msg-only"),
    ).rejects.toThrow("MESSAGE_NOT_FOUND");
  });
});

describe("public entry points cannot cross-workshop dispatch", () => {
  it("source audit: no call site invokes dispatchMessage with a single argument", () => {
    const root = join(process.cwd(), "src");
    const offenders: string[] = [];

    function walk(dir: string) {
      for (const name of readdirSync(dir, { withFileTypes: true })) {
        if (name.name.endsWith(".test.ts")) continue;
        const path = join(dir, name.name);
        if (name.isDirectory()) {
          walk(path);
          continue;
        }
        if (!name.name.endsWith(".ts") && !name.name.endsWith(".tsx")) continue;
        const src = readFileSync(path, "utf8");
        // Match dispatchMessage(<single-arg>) — no comma before closing paren.
        const re = /dispatchMessage\s*\(\s*([^,\)]+)\s*\)/g;
        let m: RegExpExecArray | null;
        while ((m = re.exec(src))) {
          offenders.push(`${path}: dispatchMessage(${m[1].trim()})`);
        }
      }
    }

    walk(root);
    expect(offenders).toEqual([]);
  });

  it("cron communications route rejects unauthenticated callers", async () => {
    vi.resetModules();
    delete process.env.CRON_SECRET;
    const processDue = vi.fn();
    vi.doMock("@/features/communications/hub", () => ({
      processDueScheduledMessages: (...args: unknown[]) => processDue(...args),
    }));
    const { GET } = await import("@/app/api/cron/communications/route");
    const res = await GET(new Request("http://localhost/api/cron/communications"));
    expect(res.status).toBe(401);
    expect(processDue).not.toHaveBeenCalled();
  });

  it("cron communications route with wrong bearer is rejected", async () => {
    vi.resetModules();
    process.env.CRON_SECRET = "expected-secret";
    const processDue = vi.fn();
    vi.doMock("@/features/communications/hub", () => ({
      processDueScheduledMessages: (...args: unknown[]) => processDue(...args),
    }));
    const { POST } = await import("@/app/api/cron/communications/route");
    const res = await POST(
      new Request("http://localhost/api/cron/communications", {
        method: "POST",
        headers: { Authorization: "Bearer wrong" },
      }),
    );
    expect(res.status).toBe(401);
    expect(processDue).not.toHaveBeenCalled();
  });
});
