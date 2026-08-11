import {
  getNowPaymentsApiBase,
  resolveNowPaymentsConfig,
} from "./config";

export type CreateInvoiceInput = {
  priceAmount: number;
  priceCurrency?: string;
  orderId: string;
  orderDescription: string;
  ipnCallbackUrl: string;
  successUrl: string;
  cancelUrl: string;
  payCurrency?: string | null;
};

export type CreateInvoiceResult = {
  id: string | number;
  invoiceUrl: string;
  orderId: string;
};

type InvoiceApiResponse = {
  id?: string | number;
  invoice_url?: string;
  order_id?: string;
  message?: string;
  status?: boolean;
  errors?: unknown;
};

export async function createNowPaymentsInvoice(
  input: CreateInvoiceInput,
): Promise<CreateInvoiceResult> {
  const { apiKey, preferredPayCurrency } = resolveNowPaymentsConfig();
  if (!apiKey) throw new Error("NOWPAYMENTS_NOT_CONFIGURED");

  const payCurrency = input.payCurrency ?? preferredPayCurrency;
  const body: Record<string, unknown> = {
    price_amount: input.priceAmount,
    price_currency: (input.priceCurrency || "eur").toLowerCase(),
    order_id: input.orderId,
    order_description: input.orderDescription,
    ipn_callback_url: input.ipnCallbackUrl,
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
  };
  if (payCurrency) {
    body.pay_currency = payCurrency;
  }

  const res = await fetch(`${getNowPaymentsApiBase()}/invoice`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  const json = (await res.json().catch(() => ({}))) as InvoiceApiResponse;
  if (!res.ok || !json.invoice_url) {
    const detail =
      typeof json.message === "string"
        ? json.message
        : `HTTP ${res.status}`;
    console.error("[nowpayments] create invoice failed", detail, json);
    throw new Error("NOWPAYMENTS_INVOICE_FAILED");
  }

  return {
    id: json.id ?? input.orderId,
    invoiceUrl: json.invoice_url,
    orderId: json.order_id || input.orderId,
  };
}
