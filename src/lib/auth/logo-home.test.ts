import { describe, expect, it } from "vitest";
import { logoHomeForSession, logoHomeHref } from "./logo-home";

describe("logoHomeHref", () => {
  it("maps app/workshop/admin contexts to dashboards", () => {
    expect(logoHomeHref("marketing")).toBe("/");
    expect(logoHomeHref("app")).toBe("/app");
    expect(logoHomeHref("workshop")).toBe("/workshop");
    expect(logoHomeHref("admin")).toBe("/admin");
  });

  it("sends logged-in marketing visitors to app dashboard", () => {
    expect(logoHomeForSession(false)).toBe("/");
    expect(logoHomeForSession(true)).toBe("/app");
  });
});
