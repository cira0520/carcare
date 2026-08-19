import { beforeEach, describe, expect, it, vi } from "vitest";

const requireApiUser = vi.fn();
const getVehicleForUser = vi.fn();
const listServicesForVehicle = vi.fn();

vi.mock("@/lib/api/auth", () => ({
  requireApiUser: (...args: unknown[]) => requireApiUser(...args),
  jsonError: (message: string, status: number, detail?: string) =>
    Response.json({ message, detail }, { status }),
}));

vi.mock("@/features/vehicles/service", () => ({
  getVehicleForUser: (...args: unknown[]) => getVehicleForUser(...args),
  toVehicleDto: (v: { id: string }) => v,
  deleteVehicle: vi.fn(),
  updateVehicle: vi.fn(),
}));

vi.mock("@/features/service-book/service", () => ({
  listServicesForVehicle: (...args: unknown[]) => listServicesForVehicle(...args),
  createServiceRecord: vi.fn(),
}));

vi.mock("@/features/vehicles/photo", () => ({
  saveVehiclePhoto: vi.fn(),
}));

describe("vehicle API authorization", () => {
  beforeEach(() => {
    vi.resetModules();
    requireApiUser.mockReset();
    getVehicleForUser.mockReset();
    listServicesForVehicle.mockReset();
  });

  it("returns 404 when user requests another user's vehicle", async () => {
    requireApiUser.mockResolvedValue({ user: { id: "user-a" }, error: null });
    getVehicleForUser.mockResolvedValue(null);

    const { GET } = await import("@/app/api/v1/vehicles/[id]/route");
    const res = await GET(new Request("http://localhost/api/v1/vehicles/v-other"), {
      params: Promise.resolve({ id: "v-other" }),
    });

    expect(res.status).toBe(404);
    expect(getVehicleForUser).toHaveBeenCalledWith("user-a", "v-other");
  });

  it("does not list services for another user's vehicle", async () => {
    requireApiUser.mockResolvedValue({ user: { id: "user-a" }, error: null });
    listServicesForVehicle.mockResolvedValue([]);

    const { GET } = await import("@/app/api/v1/vehicles/[id]/services/route");
    const res = await GET(
      new Request("http://localhost/api/v1/vehicles/v-other/services"),
      { params: Promise.resolve({ id: "v-other" }) },
    );

    expect(res.status).toBe(200);
    expect(listServicesForVehicle).toHaveBeenCalledWith("user-a", "v-other");
    const body = await res.json();
    expect(body.data).toEqual([]);
  });
});

describe("receipt scan rate limit", () => {
  beforeEach(() => {
    vi.resetModules();
    requireApiUser.mockReset();
  });

  it("returns 429 after repeated scans", async () => {
    requireApiUser.mockResolvedValue({ user: { id: "u1" }, error: null });
    const { POST } = await import("@/app/api/v1/receipts/scan/route");

    for (let i = 0; i < 10; i++) {
      const ok = await POST(
        new Request("http://localhost/api/v1/receipts/scan", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ filename: "r.jpg" }),
        }),
      );
      expect(ok.status).toBe(200);
    }

    const blocked = await POST(
      new Request("http://localhost/api/v1/receipts/scan", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ filename: "r.jpg" }),
      }),
    );
    expect(blocked.status).toBe(429);
  });
});
