import { createReadStream, existsSync, statSync } from "fs";
import { join } from "path";
import { Readable } from "stream";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED = new Set(["carcare.apk"]);

function resolveApkPath(name: string) {
  return (
    process.env.APK_FILE_PATH?.trim() ||
    join(process.cwd(), "public", "apk", name)
  );
}

type RouteProps = {
  params: Promise<{ name: string }>;
};

/** Fallback if Caddy is not yet serving /apk/* from the host mount. */
export async function GET(_request: Request, { params }: RouteProps) {
  const { name } = await params;
  if (!ALLOWED.has(name)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = resolveApkPath(name);
  if (!existsSync(filePath)) {
    return NextResponse.json(
      {
        error: "APK not found on server",
        hint: "Copy APK to /opt/carcare/data/apk/carcare.apk and recreate web/caddy",
      },
      { status: 404 },
    );
  }

  const stat = statSync(filePath);
  const stream = createReadStream(filePath);
  const webStream = Readable.toWeb(stream) as ReadableStream;

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.android.package-archive",
      "Content-Length": String(stat.size),
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
