/**
 * Store / APK download URLs.
 * APK defaults to the production path `/apk/carcare.apk` (place the file under
 * `public/apk/` or mount `./data/apk` → `/app/public/apk` on the VPS).
 */
export const DEFAULT_APK_PATH = "/apk/carcare.apk";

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
    /** Direct APK is always offered via default path or explicit env URL. */
    apkReady: true,
  };
}
