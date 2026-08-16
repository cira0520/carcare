import { createHash } from "crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const inserted: Array<Record<string, unknown>> = [];
const updatedWhere: unknown[] = [];

vi.mock("@/lib/db/client", () => ({
  getDb: async () => ({
    insert: () => ({
      values: async (v: Record<string, unknown>) => {
        inserted.push(v);
      },
    }),
    update: () => ({
      set: (patch: Record<string, unknown>) => ({
        where: (clause: unknown) => ({
          returning: async () => {
            updatedWhere.push({ patch, clause });
            // Simulate no matching unused ticket by default.
            return [];
          },
        }),
      }),
    }),
  }),
}));

describe("admin bootstrap ticket persistence", () => {
  beforeEach(() => {
    inserted.length = 0;
    updatedWhere.length = 0;
  });

  it("stores only a hash of the raw ticket", async () => {
    const { createAdminBootstrapTicket } = await import("./bootstrap-ticket");
    const { ticket } = await createAdminBootstrapTicket({
      adminId: "admin-1",
      locale: "en",
    });
    expect(ticket.length).toBeGreaterThan(20);
    expect(inserted).toHaveLength(1);
    const storedHash = String(inserted[0]?.tokenHash);
    expect(storedHash).toBe(
      createHash("sha256").update(ticket).digest("hex"),
    );
    expect(storedHash).not.toBe(ticket);
    expect(JSON.stringify(inserted)).not.toContain(ticket);
  });

  it("consume returns null for invalid ticket", async () => {
    const { consumeAdminBootstrapTicket } = await import("./bootstrap-ticket");
    await expect(consumeAdminBootstrapTicket("nope")).resolves.toBeNull();
  });
});
