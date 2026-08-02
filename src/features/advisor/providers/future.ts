/**
 * Placeholder providers for future capabilities.
 * Wire them into `defaultProviders` when ready — no chat pipeline changes required.
 */
import type { ContextProvider } from "./types";

export const photoAnalysisProvider: ContextProvider = {
  id: "photos",
  async collect() {
    return null;
  },
  async collectAttachments() {
    return [];
  },
};

export const obdLogProvider: ContextProvider = {
  id: "obd_logs",
  async collect() {
    return null;
  },
  async collectAttachments() {
    return [];
  },
};

export const receiptAnalysisProvider: ContextProvider = {
  id: "receipts",
  async collect() {
    return null;
  },
  async collectAttachments() {
    return [];
  },
};

export const voiceProvider: ContextProvider = {
  id: "voice",
  async collect() {
    return null;
  },
  async collectAttachments() {
    return [];
  },
};

export const futureProviders: ContextProvider[] = [
  photoAnalysisProvider,
  obdLogProvider,
  receiptAnalysisProvider,
  voiceProvider,
];
