/**
 * Shared domain / DTO types (scaffold).
 */

export type VehicleId = string;
export type UserId = string;

export type ApiErrorBody = {
  title: string;
  detail?: string;
  status: number;
};
