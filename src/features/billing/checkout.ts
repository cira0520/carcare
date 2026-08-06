import type { BillingInterval, PaidPlan } from "./plans";
import { getLemonVariantId } from "./plans";
import { getAppBaseUrl, lemonFetch } from "./lemon";
import { resolveLemonConfig } from "./lemon-config";

type CheckoutResponse = {
  data?: {
    attributes?: {
      url?: string;
    };
  };
};

export async function createCheckoutSession(input: {
  userId: string;
  email: string;
  name?: string | null;
  plan: PaidPlan;
  interval?: BillingInterval;
  locale: string;
}): Promise<string> {
  const interval = input.interval ?? "monthly";
  const variantId = await getLemonVariantId(input.plan, interval);
  if (!variantId) {
    throw new Error("LEMON_VARIANT_MISSING");
  }

  const { storeId } = await resolveLemonConfig();
  if (!storeId) throw new Error("LEMON_NOT_CONFIGURED");

  const base = getAppBaseUrl();
  const locale = input.locale || "en";

  const payload = {
    data: {
      type: "checkouts",
      attributes: {
        checkout_data: {
          email: input.email,
          name: input.name || undefined,
          custom: {
            user_id: input.userId,
            plan: input.plan,
            interval,
            tenant: "b2c",
          },
        },
        product_options: {
          redirect_url: `${base}/${locale}/app/billing?success=1&plan=${input.plan}&interval=${interval}`,
        },
        checkout_options: {
          embed: false,
        },
      },
      relationships: {
        store: {
          data: { type: "stores", id: String(storeId) },
        },
        variant: {
          data: { type: "variants", id: String(variantId) },
        },
      },
    },
  };

  const res = await lemonFetch<CheckoutResponse>("/checkouts", {
    method: "POST",
    json: payload,
  });

  const url = res.data?.attributes?.url;
  if (!url) throw new Error("CHECKOUT_URL_MISSING");
  return url;
}
