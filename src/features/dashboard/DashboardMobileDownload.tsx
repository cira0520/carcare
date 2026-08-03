import { getTranslations } from "next-intl/server";
import { Smartphone } from "lucide-react";
import { AppDownloadBadges } from "@/components/landing/AppDownload";
import { getAppDownloadLinks } from "@/lib/app-downloads";

/** Dashboard CTA: install Android APK / store apps. */
export async function DashboardMobileDownload({
  tone = "light",
}: {
  tone?: "light" | "onDark";
}) {
  const t = await getTranslations("dashboard.getApp");
  const links = getAppDownloadLinks();

  const shell =
    tone === "onDark"
      ? "border-white/15 bg-white/5 text-hero-ink"
      : "border-border bg-surface text-foreground";

  return (
    <section
      className={`rounded-2xl border px-5 py-5 md:px-6 ${shell}`}
      aria-labelledby="dashboard-get-app"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
              tone === "onDark" ? "bg-accent/25 text-accent" : "bg-accent/15 text-accent-strong"
            }`}
          >
            <Smartphone className="h-5 w-5" aria-hidden />
          </span>
          <div className="min-w-0">
            <h2
              id="dashboard-get-app"
              className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight"
            >
              {t("title")}
            </h2>
            <p
              className={`mt-1 text-sm ${
                tone === "onDark" ? "text-hero-ink/65" : "text-muted"
              }`}
            >
              {t("subtitle")}
            </p>
            {links.apkReady ? (
              <a
                href={links.apk}
                className={`mt-2 inline-flex text-sm font-semibold underline-offset-2 hover:underline ${
                  tone === "onDark" ? "text-accent" : "text-accent-strong"
                }`}
                download
              >
                {t("apkCta")}
              </a>
            ) : null}
          </div>
        </div>
        <AppDownloadBadges className="shrink-0" />
      </div>
    </section>
  );
}
