#!/usr/bin/env node
/**
 * CI guard: production mobile builds must not embed localhost API URLs.
 */
import { readFileSync } from "fs";
import { join } from "path";

const root = join(process.cwd());
const eas = JSON.parse(readFileSync(join(root, "eas.json"), "utf8"));
const profiles = eas.build || {};

let failed = false;

for (const [name, profile] of Object.entries(profiles)) {
  if (name === "development") continue;

  const url = profile.env?.EXPO_PUBLIC_API_URL;
  if (!url) {
    console.error(`[verify-prod-config] Missing EXPO_PUBLIC_API_URL in profile "${name}"`);
    failed = true;
    continue;
  }
  if (/localhost|127\.0\.0\.1|10\.0\.2\.2/.test(url)) {
    console.error(
      `[verify-prod-config] Profile "${name}" must not use localhost: ${url}`,
    );
    failed = true;
  }
  if (!url.startsWith("https://")) {
    console.error(
      `[verify-prod-config] Profile "${name}" must use HTTPS: ${url}`,
    );
    failed = true;
  }
}

if (failed) process.exit(1);
console.log("[verify-prod-config] OK — production API URLs look valid");
