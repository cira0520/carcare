import { beforeEach, describe, expect, it, vi } from "vitest";

const requireApiUser = vi.fn();
const getVehicleForUser = vi.fn();
const refreshVehicleTruthCache = vi.fn();
const getVehicleTruthForUser = vi.fn();
const getSessionUser = vi.fn();
const revalidatePath = vi.fn();

vi.mock("@/lib/api/auth", () => ({
  requireApiUser: (...args: unknown[]) => requireApiUser(...args),
  jsonError: (code: string, status: number, message: string) =>
    new Response(JSON.stringify({ error: code, message }), { status }),
}));

vi.mock("@/features/vehicles/service", () => ({
  getVehicleForUser: (...args: unknown[]) => getVehicleForUser(...args),
}));

vi.mock("@/features/truth-engine", () => ({
  refreshVehicleTruthCache: (...args: unknown[]) =>
    refreshVehicleTruthCache(...args),
  getVehicleTruthForUser: (...args: unknown[]) =>
    getVehicleTruthForUser(...args),
  buildAiTruthContext: () => ({}),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: () => getSessionUser(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));

describe("H3 truth refresh ownership", () => {
  beforeEach(() => {
    vi.resetModules();
    requireApiUser.mockReset();
    getVehicleForUser.mockReset();
    refreshVehicleTruthCache.mockReset();
    getVehicleTruthForUser.mockReset();
    getSessionUser.mockReset();
  });

  it("allows own vehicle refresh via API", async () => {
    requireApiUser.mockResolvedValue({
      user: { id: "u1" },
      error: null,
    });
    getVehicleForUser.mockResolvedValue({ id: "v1", userId: "u1" });
    refreshVehicleTruthCache.mockResolvedValue({});
    getVehicleTruthForUser.mockResolvedValue({
      vehicleId: "v1",
      integrity: { totalScore: 1 },
      health: {},
      mileage: {
        score: 1,
        trustedCurrent: 1,
        decreases: [],
        confirmedBySources: [],
        reasons: [],
      },
      whatWeKnow: [],
      missing: [],
      conflicts: [],
      purchase: {},
      carcareVerified: false,
      timeline: [],
    });

    const { GET } = await import(
      "@/app/api/v1/vehicles/[id]/truth/route"
    );
    const res = await GET(
      new Request("http://localhost/api/v1/vehicles/v1/truth?refresh=1"),
      { params: Promise.resolve({ id: "v1" }) },
    );
    expect(res.status).toBe(200);
    expect(getVehicleForUser).toHaveBeenCalledWith("u1", "v1");
    expect(refreshVehicleTruthCache).toHaveBeenCalledWith("v1", "en");
  });

  it("rejects another user's vehicle before refresh", async () => {
    requireApiUser.mockResolvedValue({
      user: { id: "u1" },
      error: null,
    });
    getVehicleForUser.mockResolvedValue(null);

    const { GET } = await import(
      "@/app/api/v1/vehicles/[id]/truth/route"
    );
    const res = await GET(
      new Request("http://localhost/api/v1/vehicles/v2/truth?refresh=1"),
      { params: Promise.resolve({ id: "v2" }) },
    );
    expect(res.status).toBe(404);
    expect(refreshVehicleTruthCache).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated API refresh", async () => {
    requireApiUser.mockResolvedValue({
      user: null,
      error: new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
      }),
    });

    const { GET } = await import(
      "@/app/api/v1/vehicles/[id]/truth/route"
    );
    const res = await GET(
      new Request("http://localhost/api/v1/vehicles/v1/truth?refresh=1"),
      { params: Promise.resolve({ id: "v1" }) },
    );
    expect(res.status).toBe(401);
    expect(getVehicleForUser).not.toHaveBeenCalled();
    expect(refreshVehicleTruthCache).not.toHaveBeenCalled();
  });

  it("refreshTruthAction skips refresh for non-owned vehicle", async () => {
    getSessionUser.mockResolvedValue({ id: "u1" });
    getVehicleForUser.mockResolvedValue(null);
    const { refreshTruthAction } = await import(
      "@/features/truth-engine/actions"
    );
    const fd = new FormData();
    fd.set("vehicleId", "v-other");
    fd.set("locale", "en");
    await refreshTruthAction(fd);
    expect(refreshVehicleTruthCache).not.toHaveBeenCalled();
  });

  it("refreshTruthAction refreshes owned vehicle", async () => {
    getSessionUser.mockResolvedValue({ id: "u1" });
    getVehicleForUser.mockResolvedValue({ id: "v1" });
    refreshVehicleTruthCache.mockResolvedValue({});
    const { refreshTruthAction } = await import(
      "@/features/truth-engine/actions"
    );
    const fd = new FormData();
    fd.set("vehicleId", "v1");
    fd.set("locale", "en");
    await refreshTruthAction(fd);
    expect(refreshVehicleTruthCache).toHaveBeenCalledWith("v1", "en");
  });
});
