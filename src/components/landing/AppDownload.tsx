import { getTranslations } from "next-intl/server";
import { getAppDownloadLinks } from "@/lib/app-downloads";

/** Official-style Google Play mark (multicolor triangle). */
function GooglePlayMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#00A0FF"
        d="M3.6 2.3c-.3.2-.5.6-.5 1v17.4c0 .4.2.8.5 1l9.7-9.7L3.6 2.3z"
      />
      <path
        fill="#FFD500"
        d="M15.8 9.4 5.1 3.1l10.1 5.7 2.6 1.5-2 1.1z"
      />
      <path
        fill="#FF3A44"
        d="M5.1 20.9l10.7-6.1-2.6-1.5-8.1 7.6z"
      />
      <path
        fill="#00F076"
        d="M18.6 11.1 16.1 9.7l-2.2 2.2 2.2 2.2 2.5-1.4c.6-.4.6-1.2 0-1.6z"
      />
    </svg>
  );
}

function AppleMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      fill="currentColor"
    >
      <path d="M16.7 12.6c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.7-2.8-.7-1.4 0-2.8.9-3.5 2.2-1.5 2.6-.4 6.5 1.1 8.6.7 1 1.6 2.2 2.8 2.1 1.1 0 1.5-.7 2.9-.7s1.7.7 2.9.7c1.2 0 2-.9 2.7-1.9.8-1.2 1.2-2.3 1.2-2.4-.1 0-2.3-.9-2.3-3.4zM14.5 5.8c.6-.8 1.1-1.8.9-2.9-1 .1-2.1.7-2.7 1.5-.6.7-1.1 1.8-.9 2.8 1 .1 2-.6 2.7-1.4z" />
    </svg>
  );
}

function ApkMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 19h14" />
    </svg>
  );
}

type BadgeProps = {
  href: string;
  label: string;
  sublabel: string;
  ready: boolean;
  children: React.ReactNode;
};

function StoreBadge({
  href,
  label,
  sublabel,
  ready,
  children,
}: BadgeProps) {
  const className =
    "inline-flex h-[52px] min-w-[158px] items-center gap-3 rounded-[9px] border-[1.5px] border-white bg-black px-3.5 text-white transition-opacity";

  if (!ready) {
    return (
      <div
        className={`${className} cursor-default opacity-70`}
        role="status"
        aria-label={`${label}: ${sublabel}`}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center text-white">
          {children}
        </span>
        <span className="flex flex-col items-start leading-none">
          <span className="text-[9px] font-medium tracking-[0.06em] text-white/95 uppercase">
            {sublabel}
          </span>
          <span className="mt-0.5 text-[17px] font-semibold tracking-tight text-white">
            {label}
          </span>
        </span>
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} hover:opacity-90`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center text-white">
        {children}
      </span>
      <span className="flex flex-col items-start leading-none">
        <span className="text-[9px] font-medium tracking-[0.06em] text-white/95 uppercase">
          {sublabel}
        </span>
        <span className="mt-0.5 text-[17px] font-semibold tracking-tight text-white">
          {label}
        </span>
      </span>
    </a>
  );
}

type AppDownloadBadgesProps = {
  tone?: "dark" | "light";
  className?: string;
};

export async function AppDownloadBadges({
  className = "",
}: AppDownloadBadgesProps) {
  const t = await getTranslations("download");
  const links = getAppDownloadLinks();
  const soon = t("comingSoon");

  return (
    <div id="download" className={`flex flex-wrap gap-3 ${className}`}>
      <StoreBadge
        href={links.playStore}
        label={t("playStore")}
        sublabel={links.playReady ? t("getItOn") : soon}
        ready={links.playReady}
      >
        <GooglePlayMark className="h-7 w-7" />
      </StoreBadge>
      <StoreBadge
        href={links.appStore}
        label={t("appStore")}
        sublabel={links.appStoreReady ? t("downloadOn") : soon}
        ready={links.appStoreReady}
      >
        <AppleMark className="h-7 w-7" />
      </StoreBadge>
      <StoreBadge
        href={links.apk}
        label={t("apk")}
        sublabel={links.apkReady ? t("direct") : soon}
        ready={links.apkReady}
      >
        <ApkMark className="h-6 w-6" />
      </StoreBadge>
    </div>
  );
}

export async function AppDownloadSection() {
  const t = await getTranslations("download");
  const links = getAppDownloadLinks();
  const anyReady = links.playReady || links.appStoreReady || links.apkReady;

  return (
    <section
      id="get-app"
      className="scroll-mt-20 border-t border-border/70 bg-background text-foreground"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 md:flex-row md:items-end md:justify-between md:px-8 md:py-20">
        <div className="max-w-xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {anyReady ? t("subtitle") : t("subtitleSoon")}
          </p>
        </div>
        <AppDownloadBadges />
      </div>
    </section>
  );
}
