import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { platformSettings } from "@/lib/db/schema/admin";

export const CRYPTO_CONFIG_KEY = "billing.crypto";

/** Built-in receiving options admins can fill addresses for. */
export const CRYPTO_WALLET_OPTIONS = [
  {
    id: "btc",
    asset: "BTC",
    network: "Bitcoin",
    kind: "volatile" as const,
    placeholder: "bc1… or 1… / 3…",
  },
  {
    id: "eth",
    asset: "ETH",
    network: "Ethereum",
    kind: "volatile" as const,
    placeholder: "0x…",
  },
  {
    id: "bnb",
    asset: "BNB",
    network: "BEP20",
    kind: "volatile" as const,
    placeholder: "0x…",
  },
  {
    id: "usdt_trc20",
    asset: "USDT",
    network: "TRC20",
    kind: "stable" as const,
    placeholder: "T…",
  },
  {
    id: "usdt_erc20",
    asset: "USDT",
    network: "ERC20",
    kind: "stable" as const,
    placeholder: "0x…",
  },
  {
    id: "usdt_bep20",
    asset: "USDT",
    network: "BEP20",
    kind: "stable" as const,
    placeholder: "0x…",
  },
  {
    id: "usdc_erc20",
    asset: "USDC",
    network: "ERC20",
    kind: "stable" as const,
    placeholder: "0x…",
  },
] as const;

export type CryptoWalletOptionId = (typeof CRYPTO_WALLET_OPTIONS)[number]["id"];

export type CryptoConfigStored = {
  enabled?: boolean;
  contactEmail?: string | null;
  /** Map of option id → receiving address */
  wallets?: Partial<Record<CryptoWalletOptionId, string>>;
};

export type CryptoWalletOption = {
  id: CryptoWalletOptionId;
  asset: string;
  network: string;
  kind: "stable" | "volatile";
  address: string;
};

export type CryptoWalletConfig = {
  enabled: boolean;
  ready: boolean;
  contactEmail: string;
  wallets: CryptoWalletOption[];
  source: "database" | "env" | "none";
};

function defaultContactEmail(): string {
  return (
    process.env.CRYPTO_CONTACT_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.match(/<([^>]+)>/)?.[1]?.trim() ||
    "hello@carcaredigital.com"
  );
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
    (o) =>
      o.asset === asset &&
      o.network.toUpperCase() === network,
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

  // Legacy single-address env without matching catalog id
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

function walletsFromStored(
  stored: CryptoConfigStored,
): CryptoWalletOption[] {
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

/**
 * Resolve crypto payment config: admin DB overrides env fallback.
 */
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
    contactEmail: stored.contactEmail?.trim() || defaultContactEmail(),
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
    contactEmail: input.contactEmail?.trim() || null,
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
