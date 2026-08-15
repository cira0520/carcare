/**
 * Store / APK download URLs.
 * APK defaults to the production path `/apk/carcare.apk` (place the file under
 * `public/apk/` or mount `./data/apk` → `/app/public/apk` on the VPS).
 */
import { existsSync } from "fs";
import { join } from "path";

export const DEFAULT_APK_PATH = "/apk/carcare.apk";

function apkFileExists(): boolean {
  const envPath = process.env.APK_FILE_PATH?.trim();
  if (envPath && existsSync(envPath)) return true;
  return existsSync(join(process.cwd(), "public", "apk", "carcare.apk"));
}

export function getAppDownloadLinks() {
  const play =
    process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim() || "#download";
  const appStore =
    process.env.NEXT_PUBLIC_APP_STORE_URL?.trim() || "#download";
  const apkEnv = process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL?.trim();
  const apk = apkEnv || DEFAULT_APK_PATH;

  return {
    playStore: play,
    appStore,
    apk,
    playReady: Boolean(process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim()),
    appStoreReady: Boolean(process.env.NEXT_PUBLIC_APP_STORE_URL?.trim()),
    /** Only offer APK when the file exists on disk or an explicit URL is set. */
    apkReady: Boolean(apkEnv) || apkFileExists(),
  };
}
