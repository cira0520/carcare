/** Client-safe catalog — no DB / Node imports (used by admin + billing UI). */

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
