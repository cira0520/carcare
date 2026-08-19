import { describe, expect, it } from "vitest";
import { ApiError } from "./client";
import { formatApiError } from "./errors";

describe("formatApiError", () => {
  it("maps 401 to session message", () => {
    expect(formatApiError(new ApiError("Unauthorized", 401))).toBe(
      "Your session expired. Please sign in again.",
    );
  });

  it("maps network failures", () => {
    expect(
      formatApiError(new ApiError("Cannot reach API at https://x.com", 0)),
    ).toContain("Cannot reach the server");
  });

  it("maps 429", () => {
    expect(formatApiError(new ApiError("Too many", 429))).toContain(
      "Too many requests",
    );
  });
});
