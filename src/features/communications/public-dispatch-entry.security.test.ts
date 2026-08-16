import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * End-to-end public entry matrix for message dispatch.
 * Every user-reachable path that can send/retry must bind workshop.
 */

const getSessionUser = vi.fn();
const requireWorkshopPermission = vi.fn();
const getMessage = vi.fn();
const dispatchMessage = vi.fn();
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
  getOrCreateCommSettings: vi.fn(),
  updateCommSettings: vi.fn(),
}));

vi.mock("@/features/communications/service/templates", () => ({
  seedSystemTemplates: vi.fn(),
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

describe("public dispatch entry matrix", () => {
  beforeEach(() => {
    vi.resetModules();
    getSessionUser.mockReset();
    requireWorkshopPermission.mockReset();
    getMessage.mockReset();
    dispatchMessage.mockReset();
  });

  function retryForm(workshopId: string, messageId: string) {
    const fd = new FormData();
    fd.set("locale", "en");
    fd.set("workshopId", workshopId);
    fd.set("messageId", messageId);
    return fd;
  }

  it("retryMessageAction: Workshop A cannot dispatch Workshop B message id", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    // getMessage is workshop-scoped — returns null for foreign message.
    getMessage.mockResolvedValue(null);

    const { retryMessageAction } = await import("./actions");
    await expect(
      retryMessageAction(retryForm("ws-a", "msg-owned-by-b")),
    ).rejects.toThrow("MESSAGE_NOT_FOUND");
    expect(dispatchMessage).not.toHaveBeenCalled();
  });

  it("retryMessageAction: even if getMessage were bypassed, hub requires workshopId", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    getMessage.mockResolvedValue({ id: "msg-1", workshopId: "ws-a" });
    dispatchMessage.mockResolvedValue({ id: "msg-1" });

    const { retryMessageAction } = await import("./actions");
    await expect(retryMessageAction(retryForm("ws-a", "msg-1"))).rejects.toThrow(
      /NEXT_REDIRECT/,
    );
    // Critical: workshop id is passed into hub — not message id alone.
    expect(dispatchMessage).toHaveBeenCalledWith("ws-a", "msg-1");
    expect(dispatchMessage).not.toHaveBeenCalledWith("msg-1");
  });

  it("retryMessageAction: mismatched message.workshopId is rejected before hub", async () => {
    getSessionUser.mockResolvedValue({ id: "user-a" });
    requireWorkshopPermission.mockResolvedValue({ workshop: { id: "ws-a" } });
    // Simulate a buggy loader returning a foreign row.
    getMessage.mockResolvedValue({ id: "msg-b", workshopId: "ws-b" });

    const { retryMessageAction } = await import("./actions");
    await expect(
      retryMessageAction(retryForm("ws-a", "msg-b")),
    ).rejects.toThrow("MESSAGE_NOT_FOUND");
    expect(dispatchMessage).not.toHaveBeenCalled();
  });
});
