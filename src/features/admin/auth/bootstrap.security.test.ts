import { beforeEach, describe, expect, it, vi } from "vitest";

const requireApiAdmin = vi.fn();
const createAdminBootstrapTicket = vi.fn();
const consumeAdminBootstrapTicket = vi.fn();
const createAdminSession = vi.fn();

vi.mock("@/lib/api/admin-auth", () => ({
  requireApiAdmin: (...args: unknown[]) => requireApiAdmin(...args),
  bearerToken: () => null,
}));

vi.mock("@/features/admin/auth/bootstrap-ticket", () => ({
  createAdminBootstrapTicket: (...args: unknown[]) =>
    createAdminBootstrapTicket(...args),
  consumeAdminBootstrapTicket: (...args: unknown[]) =>
    consumeAdminBootstrapTicket(...args),
  ADMIN_BOOTSTRAP_TICKET_TTL_MS: 60_000,
}));

vi.mock("@/features/admin/auth/session", () => ({
  createAdminSession: (...args: unknown[]) => createAdminSession(...args),
}));

vi.mock("@/i18n/routing", () => ({
  routing: { locales: ["en", "de", "sr"], defaultLocale: "en" },
}));

describe("H6 admin bootstrap ticket exchange", () => {
  beforeEach(() => {
    vi.resetModules();
    requireApiAdmin.mockReset();
    createAdminBootstrapTicket.mockReset();
    consumeAdminBootstrapTicket.mockReset();
    createAdminSession.mockReset();
  });

  it("GET query token flow is rejected", async () => {
    const { GET } = await import(
      "@/app/api/v1/admin/session/bootstrap/route"
    );
    const res = await GET();
    expect(res.status).toBe(405);
  });

  it("valid short-lived ticket exchanges successfully", async () => {
    consumeAdminBootstrapTicket.mockResolvedValue({
      adminId: "admin-1",
      locale: "en",
    });
    createAdminSession.mockResolvedValue("session-token-abc");

    const { POST } = await import(
      "@/app/api/v1/admin/session/bootstrap/route"
    );
    const res = await POST(
      new Request("http://localhost/api/v1/admin/session/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket: "one-time-ticket", locale: "en" }),
      }),
    );
    expect(res.status).toBe(200);
    expect(consumeAdminBootstrapTicket).toHaveBeenCalledWith("one-time-ticket");
    expect(createAdminSession).toHaveBeenCalledWith(
      "admin-1",
      undefined,
      expect.objectContaining({ setCookie: false }),
    );
    const setCookie = res.headers.get("set-cookie") || "";
    expect(setCookie.toLowerCase()).toContain("httponly");
    // Response must not echo the bootstrap ticket.
    const body = await res.text();
    expect(body).not.toContain("one-time-ticket");
    expect(body).not.toContain("session-token-abc");
  });

  it("reusing ticket is rejected", async () => {
    consumeAdminBootstrapTicket.mockResolvedValue(null);
    const { POST } = await import(
      "@/app/api/v1/admin/session/bootstrap/route"
    );
    const res = await POST(
      new Request("http://localhost/api/v1/admin/session/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket: "used-ticket" }),
      }),
    );
    expect(res.status).toBe(401);
    expect(createAdminSession).not.toHaveBeenCalled();
  });

  it("expired/invalid ticket is rejected", async () => {
    consumeAdminBootstrapTicket.mockResolvedValue(null);
    const { POST } = await import(
      "@/app/api/v1/admin/session/bootstrap/route"
    );
    const res = await POST(
      new Request("http://localhost/api/v1/admin/session/bootstrap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket: "expired" }),
      }),
    );
    expect(res.status).toBe(401);
  });

  it("ticket mint requires admin auth", async () => {
    requireApiAdmin.mockResolvedValue({
      admin: null,
      error: new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
      }),
    });
    const { POST } = await import(
      "@/app/api/v1/admin/session/bootstrap/ticket/route"
    );
    const res = await POST(
      new Request("http://localhost/api/v1/admin/session/bootstrap/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      }),
    );
    expect(res.status).toBe(401);
    expect(createAdminBootstrapTicket).not.toHaveBeenCalled();
  });

  it("authorized mint returns ticket without echoing secrets unexpectedly", async () => {
    requireApiAdmin.mockResolvedValue({
      admin: { id: "admin-1", email: "a@b.c" },
      error: null,
    });
    createAdminBootstrapTicket.mockResolvedValue({
      ticket: "minted-ticket",
      expiresAt: new Date("2030-01-01T00:00:00.000Z"),
    });
    const { POST } = await import(
      "@/app/api/v1/admin/session/bootstrap/ticket/route"
    );
    const res = await POST(
      new Request("http://localhost/api/v1/admin/session/bootstrap/ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: "en" }),
      }),
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.data.ticket).toBe("minted-ticket");
    expect(json.data.exchangePath).toBe("/api/v1/admin/session/bootstrap");
  });
});
