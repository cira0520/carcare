import { POST as lemonWebhookPost } from "@/app/api/webhooks/lemonsqueezy/route";

export const runtime = "nodejs";

/** @deprecated Prefer POST /api/webhooks/lemonsqueezy */
export const POST = lemonWebhookPost;
