import { beforeEach, describe, expect, it, vi } from "vitest";

const getSessionUser = vi.fn();
const requireWorkshopPermission = vi.fn();
const getMessage = vi.fn();
const dispatchMessage = vi.fn();
const getOrCreateCommSettings = vi.fn();
const seedSystemTemplates = vi.fn();
const redirect = vi.fn((url: string) => {
  const err = new Error(`NEXT_REDIRECT:${url}`);
  (err as { digest?: string }).digest = `NEXT_REDIRECT;${url}`;
  throw err;
});

vi.mock("next/navigation", () => ({
  redirect: (url: string) => redirect(url),
}));

vi.mock("@/lib/auth/session", () => ({
  getSessionUser: () => getSessionUser(),
}));

vi.mock("@/features/workshop/access", () => ({
  requireWorkshopPermission: (...args: unknown[]) =>
    requireWorkshopPermission(...args),
}));

vi.mock("@/features/communications/service/messages", () => ({
  getMessage: (...args: unknown[]) => getMessage(...args),
}));

vi.mock("@/features/communications/hub", () => ({
  dispatchMessage: (...args: unknown[]) => dispatchMessage(...args),
  sendViaHub: vi.fn(),
  sendBatchViaHub: vi.fn(),
}));

vi.mock("@/features/communications/service/settings", () => ({
  getOrCreateCommSettings: (...args: unknown[]) =>
    getOrCreateCommSettings(...args),
  updateCommSettings: vi.fn(),
}));

vi.mock("@/features/communications/service/templates", () => ({
  seedSystemTemplates: (...args: unknown[]) => seedSystemTemplates(...args),
  createTemplate: vi.fn(),
  updateTemplate: vi.fn(),
  archiveTemplate: vi.fn(),
}));

vi.mock("@/features/communications/ai", () => ({
  generateCommMessage: vi.fn(),
  translateCommMessage: vi.fn(),
  rewriteCommMessage: vi.fn(),
  COMM_AI_TONES: ["professional"],
  COMM_TRANSLATE_LANGS: ["en"],
}));

vi.mock("@/features/communications/templates/render", () => ({
  isCommChannel: () => true,
}));

vi.mock("@/lib/db/schema/communications", () => ({
  COMM_CHANNELS: ["whatsapp", "email"],
  COMM_TRIGGER_KEYS: [],
}));

describe("H1 retryMessageAction workshop binding", () => {
  beforeEach(() => {
    vi.resetModules();
    getSessionUser.mockReset();
    requireWorkshopPermission.mockReset();
    getMessage.mockReset();
    dispatchMessage.mockReset();
    redirect.mockClear();
  });

  async function load() {
    return import("./actions");
  }

  function form(workshopId: string, messageId: string) {
    const fd = new FormData();
    fd.set("locale", "en");
    fd.set("workshopId", workshopId);
    fd.set("messageId", messageId);
    return fd;
  }

  it("allows Workshop A to retry its own message", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    getMessage.mockResolvedValue({ id: "msg-1", workshopId: "ws-a" });
    dispatchMessage.mockResolvedValue(undefined);

    const { retryMessageAction } = await load();
    await expect(retryMessageAction(form("ws-a", "msg-1"))).rejects.toThrow(
      /NEXT_REDIRECT/,
    );
    expect(getMessage).toHaveBeenCalledWith("ws-a", "msg-1");
    expect(dispatchMessage).toHaveBeenCalledWith("ws-a", "msg-1");
  });

  it("rejects Workshop A retrying Workshop B message", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    getMessage.mockResolvedValue(null);

    const { retryMessageAction } = await load();
    await expect(retryMessageAction(form("ws-a", "msg-b"))).rejects.toThrow(
      "MESSAGE_NOT_FOUND",
    );
    expect(dispatchMessage).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated retry", async () => {
    getSessionUser.mockResolvedValue(null);
    const { retryMessageAction } = await load();
    await expect(retryMessageAction(form("ws-a", "msg-1"))).rejects.toThrow(
      /NEXT_REDIRECT/,
    );
    expect(requireWorkshopPermission).not.toHaveBeenCalled();
    expect(dispatchMessage).not.toHaveBeenCalled();
  });

  it("rejects user without workshop permission", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockRejectedValue(new Error("WORKSHOP_FORBIDDEN"));

    const { retryMessageAction } = await load();
    await expect(retryMessageAction(form("ws-a", "msg-1"))).rejects.toThrow(
      "WORKSHOP_FORBIDDEN",
    );
    expect(dispatchMessage).not.toHaveBeenCalled();
  });

  it("rejects missing message safely", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    getMessage.mockResolvedValue(null);

    const { retryMessageAction } = await load();
    await expect(retryMessageAction(form("ws-a", "missing"))).rejects.toThrow(
      "MESSAGE_NOT_FOUND",
    );
    expect(dispatchMessage).not.toHaveBeenCalled();
  });
});

describe("H2 ensureCommBootstrap authz", () => {
  beforeEach(() => {
    vi.resetModules();
    getSessionUser.mockReset();
    requireWorkshopPermission.mockReset();
    getOrCreateCommSettings.mockReset();
    seedSystemTemplates.mockReset();
  });

  async function load() {
    return import("./actions");
  }

  it("rejects unauthenticated bootstrap", async () => {
    getSessionUser.mockResolvedValue(null);
    const { ensureCommBootstrap } = await load();
    await expect(ensureCommBootstrap("ws-a")).rejects.toThrow("unauthorized");
    expect(getOrCreateCommSettings).not.toHaveBeenCalled();
  });

  it("rejects unauthorized workshop", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockRejectedValue(new Error("WORKSHOP_FORBIDDEN"));
    const { ensureCommBootstrap } = await load();
    await expect(ensureCommBootstrap("ws-b")).rejects.toThrow(
      "WORKSHOP_FORBIDDEN",
    );
    expect(getOrCreateCommSettings).not.toHaveBeenCalled();
  });

  it("allows authorized workshop bootstrap", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    getOrCreateCommSettings.mockResolvedValue({});
    seedSystemTemplates.mockResolvedValue(undefined);
    const { ensureCommBootstrap } = await load();
    await ensureCommBootstrap("ws-a");
    expect(requireWorkshopPermission).toHaveBeenCalledWith(
      "user-a",
      "ws-a",
      "communications.read",
    );
    expect(getOrCreateCommSettings).toHaveBeenCalledWith("ws-a");
    expect(seedSystemTemplates).toHaveBeenCalledWith("ws-a");
  });

  it("Workshop A cannot bootstrap Workshop B", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockImplementation(
      async (_uid: string, workshopId: string) => {
        if (workshopId !== "ws-a") throw new Error("WORKSHOP_FORBIDDEN");
        return { workshop: { id: "ws-a" } };
      },
    );
    const { ensureCommBootstrap } = await load();
    await expect(ensureCommBootstrap("ws-b")).rejects.toThrow(
      "WORKSHOP_FORBIDDEN",
    );
    expect(seedSystemTemplates).not.toHaveBeenCalled();
  });
});
