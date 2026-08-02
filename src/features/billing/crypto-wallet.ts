export type CryptoNetwork = string;

export type CryptoWalletConfig = {
  /** Feature flag from CRYPTO_PAYMENTS_ENABLED */
  enabled: boolean;
  /** True when a wallet address is configured and payments can be shown */
  ready: boolean;
  address: string | null;
  network: CryptoNetwork;
  asset: string;
  contactEmail: string;
};

/**
 * Server-side crypto payout wallet config.
 * Set CRYPTO_WALLET_ADDRESS to your receiving address (never put private keys in env).
 */
export function getCryptoWalletConfig(): CryptoWalletConfig {
  const enabled =
    (process.env.CRYPTO_PAYMENTS_ENABLED ?? "false").trim().toLowerCase() ===
    "true";
  const address = process.env.CRYPTO_WALLET_ADDRESS?.trim() || null;
  const network =
    process.env.CRYPTO_NETWORK?.trim() || "TRC20";
  const asset = process.env.CRYPTO_ASSET?.trim() || "USDT";
  const contactEmail =
    process.env.CRYPTO_CONTACT_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.match(/<([^>]+)>/)?.[1]?.trim() ||
    "hello@carcaredigital.com";

  return {
    enabled,
    ready: enabled && Boolean(address),
    address,
    network,
    asset,
    contactEmail,
  };
}
