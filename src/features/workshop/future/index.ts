/**
 * Future modules (not in MVP):
 * - invoices / fiscalization
 * - inventory / parts warehouse
 * - multi-branch locations
 * - WhatsApp / Viber messaging
 * - online booking
 * - ERP connectors
 *
 * Keep imports here as empty stubs so feature folders stay discoverable.
 */

export const FUTURE_WORKSHOP_MODULES = [
  "invoices",
  "inventory",
  "branches",
  "messaging", // superseded by src/features/communications (FAZA 14)
  "booking",
  "erp",
] as const;

export type FutureWorkshopModule = (typeof FUTURE_WORKSHOP_MODULES)[number];
