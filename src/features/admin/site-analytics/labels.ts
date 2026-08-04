/**
 * Friendly labels for Umami metric codes (subset of Umami constants).
 */

const BROWSERS: Record<string, string> = {
  chrome: "Chrome",
  safari: "Safari",
  firefox: "Firefox",
  edge: "Edge",
  opera: "Opera",
  ie: "IE",
  samsung: "Samsung Internet",
  crios: "Chrome (iOS)",
  fxios: "Firefox (iOS)",
  "edge-ios": "Edge (iOS)",
  ios: "iOS",
  "ios-webview": "iOS (webview)",
  android: "Android Browser",
  silk: "Silk",
  yandexbrowser: "Yandex",
  ucbrowser: "UC Browser",
  brave: "Brave",
};

const OS_NAMES: Record<string, string> = {
  "Mac OS": "macOS",
  "Chrome OS": "Chrome OS",
  iOS: "iOS",
  Android: "Android",
  Windows: "Windows",
  Linux: "Linux",
  Ubuntu: "Ubuntu",
  Fedora: "Fedora",
};

const DEVICES: Record<string, string> = {
  desktop: "Desktop",
  mobile: "Mobile",
  tablet: "Tablet",
  laptop: "Laptop",
};

export function formatMetricLabel(
  type: "browser" | "os" | "device" | "country" | "region" | "city" | "language" | "screen" | "url" | "referrer",
  raw: string,
  locale = "en",
): string {
  if (!raw || raw === "(none)" || raw === "null") {
    if (type === "referrer") return "Direct / none";
    return "Unknown";
  }

  if (type === "browser") return BROWSERS[raw] || raw;
  if (type === "os") return OS_NAMES[raw] || raw;
  if (type === "device") return DEVICES[raw.toLowerCase()] || raw;

  if (type === "country" && /^[a-z]{2}$/i.test(raw)) {
    try {
      const names = new Intl.DisplayNames([locale], { type: "region" });
      return names.of(raw.toUpperCase()) || raw.toUpperCase();
    } catch {
      return raw.toUpperCase();
    }
  }

  if (type === "language" && /^[a-z]{2}/i.test(raw)) {
    try {
      const names = new Intl.DisplayNames([locale], { type: "language" });
      const code = raw.toLowerCase().split("-")[0];
      return names.of(code) || raw;
    } catch {
      return raw;
    }
  }

  return raw;
}
