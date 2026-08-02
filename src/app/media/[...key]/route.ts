import { getPublicObject } from "@/lib/storage/s3";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ key: string[] }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { key: parts } = await context.params;
  const key = parts?.join("/") ?? "";
  if (!key) {
    return new Response("Not found", { status: 404 });
  }

  const object = await getPublicObject(key);
  if (!object) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(new Uint8Array(object.body), {
    status: 200,
    headers: {
      "Content-Type": object.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Length": String(object.body.byteLength),
    },
  });
}
