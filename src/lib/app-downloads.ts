/**
 * Store / APK download URLs — set in env when listings go live.
 * Empty values keep visible badges pointing at #download (placeholders).
 */
export function getAppDownloadLinks() {
  const play =
    process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim() || "#download";
  const appStore =
    process.env.NEXT_PUBLIC_APP_STORE_URL?.trim() || "#download";
  const apk =
    process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL?.trim() || "#download";

  return {
    playStore: play,
    appStore,
    apk,
    playReady: Boolean(process.env.NEXT_PUBLIC_PLAY_STORE_URL?.trim()),
    appStoreReady: Boolean(process.env.NEXT_PUBLIC_APP_STORE_URL?.trim()),
    apkReady: Boolean(process.env.NEXT_PUBLIC_APK_DOWNLOAD_URL?.trim()),
  };
}
