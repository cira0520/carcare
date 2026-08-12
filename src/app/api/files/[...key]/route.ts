import { requireApiUser } from "@/lib/api/auth";
import { userOwnsStoredFile } from "@/features/documents/access";
import { isSafeStorageKey } from "@/lib/storage/media-visibility";
import { getPublicObject } from "@/lib/storage/s3";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ key: string[] }>;
};

/** Owner-only file delivery for vehicle documents and service attachments. */
export async function GET(request: Request, context: RouteContext) {
  const { key: parts } = await context.params;
  const key = parts?.join("/") ?? "";
  if (!isSafeStorageKey(key)) {
    return new Response("Not found", { status: 404 });
  }

  const { user, error } = await requireApiUser(request);
  if (!user) {
    return error ?? new Response("Unauthorized", { status: 401 });
  }

  if (!(await userOwnsStoredFile(user.id, key))) {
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
      "Content-Length": String(object.body.byteLength),
      "Cache-Control": "private, no-store",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
