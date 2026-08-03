import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";
import {
  CRYPTO_WALLET_OPTIONS,
  type CryptoWalletConfig,
  type CryptoWalletOption,
  type CryptoWalletOptionId,
} from "./crypto-wallet-options";

export {
  CRYPTO_WALLET_OPTIONS,
  type CryptoWalletConfig,
  type CryptoWalletOption,
  type CryptoWalletOptionId,
} from "./crypto-wallet-options";

export const CRYPTO_CONFIG_KEY = "billing.crypto";

/** Only company addresses are allowed on the public crypto “I paid” mailto. */
export const PUBLIC_CRYPTO_CONTACT_EMAIL = "office@carcaredigital.com";

export type CryptoConfigStored = {
  enabled?: boolean;
  contactEmail?: string | null;
  wallets?: Partial<Record<CryptoWalletOptionId, string>>;
};

export function isAllowedPublicContactEmail(
  email: string | null | undefined,
): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return (
    normalized === PUBLIC_CRYPTO_CONTACT_EMAIL ||
    normalized.endsWith("@carcaredigital.com")
  );
}

function defaultContactEmail(): string {
  const fromEnv = process.env.CRYPTO_CONTACT_EMAIL?.trim();
  if (isAllowedPublicContactEmail(fromEnv)) return fromEnv!;
  return PUBLIC_CRYPTO_CONTACT_EMAIL;
}

/** Resolve contact shown to users — never leaks personal Gmail from DB/env. */
export function resolvePublicCryptoContactEmail(
  storedEmail?: string | null,
): string {
  if (isAllowedPublicContactEmail(storedEmail)) {
    return storedEmail!.trim().toLowerCase();
  }
  return defaultContactEmail();
}

function isOptionId(value: string): value is CryptoWalletOptionId {
  return CRYPTO_WALLET_OPTIONS.some((o) => o.id === value);
}

export async function getStoredCryptoConfig(): Promise<CryptoConfigStored> {
  try {
    const db = await getDb();
    const rows = await db
      .select()
      .from(platformSettings)
      .where(eq(platformSettings.key, CRYPTO_CONFIG_KEY))
      .limit(1);
    const raw = rows[0]?.valueJson;
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CryptoConfigStored;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function walletsFromEnv(): CryptoWalletOption[] {
  const address = process.env.CRYPTO_WALLET_ADDRESS?.trim();
  if (!address) return [];
  const network = (process.env.CRYPTO_NETWORK?.trim() || "TRC20").toUpperCase();
  const asset = (process.env.CRYPTO_ASSET?.trim() || "USDT").toUpperCase();

  const match = CRYPTO_WALLET_OPTIONS.find(
    (o) => o.asset === asset && o.network.toUpperCase() === network,
  );
  if (match) {
    return [
      {
        id: match.id,
        asset: match.asset,
        network: match.network,
        kind: match.kind,
        address,
      },
    ];
  }

  return [
    {
      id: "usdt_trc20",
      asset,
      network: process.env.CRYPTO_NETWORK?.trim() || "TRC20",
      kind: asset === "USDT" || asset === "USDC" ? "stable" : "volatile",
      address,
    },
  ];
}

function walletsFromStored(stored: CryptoConfigStored): CryptoWalletOption[] {
  const map = stored.wallets ?? {};
  const out: CryptoWalletOption[] = [];
  for (const opt of CRYPTO_WALLET_OPTIONS) {
    const address = map[opt.id]?.trim();
    if (!address) continue;
    out.push({
      id: opt.id,
      asset: opt.asset,
      network: opt.network,
      kind: opt.kind,
      address,
    });
  }
  return out;
}

export async function resolveCryptoWalletConfig(): Promise<CryptoWalletConfig> {
  const stored = await getStoredCryptoConfig();
  const dbWallets = walletsFromStored(stored);
  const envWallets = walletsFromEnv();
  const envEnabled =
    (process.env.CRYPTO_PAYMENTS_ENABLED ?? "false").trim().toLowerCase() ===
    "true";

  const hasDbToggle = typeof stored.enabled === "boolean";
  const enabled = hasDbToggle ? Boolean(stored.enabled) : envEnabled;
  const wallets = dbWallets.length > 0 ? dbWallets : envWallets;
  const source: CryptoWalletConfig["source"] =
    dbWallets.length > 0 || hasDbToggle
      ? "database"
      : envWallets.length > 0 || envEnabled
        ? "env"
        : "none";

  return {
    enabled,
    ready: enabled && wallets.length > 0,
    contactEmail: resolvePublicCryptoContactEmail(stored.contactEmail),
    wallets,
    source,
  };
}

/** @deprecated Prefer resolveCryptoWalletConfig() */
export function getCryptoWalletConfig(): CryptoWalletConfig {
  const envEnabled =
    (process.env.CRYPTO_PAYMENTS_ENABLED ?? "false").trim().toLowerCase() ===
    "true";
  const wallets = walletsFromEnv();
  return {
    enabled: envEnabled,
    ready: envEnabled && wallets.length > 0,
    contactEmail: defaultContactEmail(),
    wallets,
    source: wallets.length || envEnabled ? "env" : "none",
  };
}

export async function saveCryptoWalletConfig(input: {
  adminId: string;
  enabled: boolean;
  contactEmail: string | null;
  wallets: Partial<Record<CryptoWalletOptionId, string>>;
}): Promise<void> {
  const cleaned: Partial<Record<CryptoWalletOptionId, string>> = {};
  for (const [id, address] of Object.entries(input.wallets)) {
    if (!isOptionId(id)) continue;
    const trimmed = address?.trim();
    if (trimmed) cleaned[id] = trimmed;
  }

  const next: CryptoConfigStored = {
    enabled: input.enabled,
    contactEmail: resolvePublicCryptoContactEmail(input.contactEmail),
    wallets: cleaned,
  };

  const db = await getDb();
  const valueJson = JSON.stringify(next);
  const rows = await db
    .select({ key: platformSettings.key })
    .from(platformSettings)
    .where(eq(platformSettings.key, CRYPTO_CONFIG_KEY))
    .limit(1);

  if (rows[0]) {
    await db
      .update(platformSettings)
      .set({
        valueJson,
        updatedAt: new Date(),
        updatedByAdminId: input.adminId,
      })
      .where(eq(platformSettings.key, CRYPTO_CONFIG_KEY));
  } else {
    await db.insert(platformSettings).values({
      key: CRYPTO_CONFIG_KEY,
      valueJson,
      updatedByAdminId: input.adminId,
    });
  }
}
