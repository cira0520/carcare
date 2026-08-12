import { computeHistoryTrust } from "@/features/service-book/verification";
import type { VerificationStatus } from "@/lib/db/schema/service-records";

export type DemoTrustServiceSample = {
  id: string;
  type: string;
  servedAt: string;
  workshop: string | null;
  verificationStatus: VerificationStatus;
};

export const DEMO_VERIFIED_SERVICES: DemoTrustServiceSample[] = [
  {
    id: "v1",
    type: "oil",
    servedAt: "2026-03-12",
    workshop: "Northside Motors",
    verificationStatus: "workshop_confirmed",
  },
  {
    id: "v2",
    type: "brakes",
    servedAt: "2025-11-02",
    workshop: "Northside Motors",
    verificationStatus: "workshop_confirmed",
  },
  {
    id: "v3",
    type: "major_service",
    servedAt: "2025-05-18",
    workshop: "BMW Partner Workshop",
    verificationStatus: "workshop_confirmed",
  },
  {
    id: "v4",
    type: "tires",
    servedAt: "2024-10-06",
    workshop: "Tire Hub",
    verificationStatus: "receipt",
  },
];

export const DEMO_UNVERIFIED_SERVICES: DemoTrustServiceSample[] = [
  {
    id: "u1",
    type: "oil",
    servedAt: "2026-01-08",
    workshop: null,
    verificationStatus: "owner",
  },
  {
    id: "u2",
    type: "brakes",
    servedAt: "2025-06-14",
    workshop: null,
    verificationStatus: "unverified",
  },
  {
    id: "u3",
    type: "filters",
    servedAt: "2024-11-20",
    workshop: null,
    verificationStatus: "unverified",
  },
  {
    id: "u4",
    type: "small_service",
    servedAt: "2024-03-02",
    workshop: null,
    verificationStatus: "owner",
  },
];

export const DEMO_VERIFIED_TRUST = computeHistoryTrust(
  DEMO_VERIFIED_SERVICES.map((s) => s.verificationStatus),
);

export const DEMO_UNVERIFIED_TRUST = computeHistoryTrust(
  DEMO_UNVERIFIED_SERVICES.map((s) => s.verificationStatus),
);

export type DemoMarketplaceTierKey = "basic" | "verified" | "certified";

export const DEMO_MARKETPLACE_TIER_ORDER: DemoMarketplaceTierKey[] = [
  "basic",
  "verified",
  "certified",
];
