import { ApiError } from "./client";

const SESSION_MESSAGES = new Set([
  "Unauthorized",
  "Session expired",
  "Invalid session",
]);

export function formatApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401 || SESSION_MESSAGES.has(error.message)) {
      return "Your session expired. Please sign in again.";
    }
    if (error.status === 403) {
      return "You don't have access to this resource.";
    }
    if (error.status === 404) {
      return "We couldn't find what you were looking for.";
    }
    if (error.status === 429) {
      return "Too many requests. Please wait a moment and try again.";
    }
    if (error.status === 0) {
      return error.message.includes("Cannot reach API")
        ? "Cannot reach the server. Check your connection and try again."
        : "Network error. Check your connection and try again.";
    }
    if (error.status >= 500) {
      return "Server error. Please try again in a moment.";
    }
    if (error.message && !error.message.startsWith("HTTP ")) {
      return error.message;
    }
    return "Something went wrong. Please try again.";
  }

  if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
    return "Network error. Check your connection and try again.";
  }

  if (error instanceof Error && error.message) {
    if (/session|unauthorized|401/i.test(error.message)) {
      return "Your session expired. Please sign in again.";
    }
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
