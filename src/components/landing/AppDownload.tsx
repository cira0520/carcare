import { getTranslations } from "next-intl/server";
import { getAppDownloadLinks } from "@/lib/app-downloads";

/** Multicolor Google Play triangle — matches official badge mark. */
function GooglePlayMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 31"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill="#EA4335"
        d="M13.1 14.7 1.1 28.2c.3.4.8.7 1.4.7.4 0 .8-.1 1.2-.4l12.8-7.4-3.4-6.4z"
      />
      <path
        fill="#FBBC04"
        d="M26.3 12.7 21.4 9.9l-3.8 3.9 3.5 3.5 5.2-3c.7-.4 1.1-1.1.9-1.9-.1-.3-.4-.6-.9-.7z"
      />
      <path
        fill="#4285F4"
        d="M1.1 2.8C.8 3.2.6 3.7.6 4.3v22.4c0 .6.2 1.1.5 1.5L14.2 14.7 1.1 2.8z"
      />
      <path
        fill="#34A853"
        d="M13.9 15.5 17.6 11.6 4.1 1.1C3.7.9 3.3.8 2.9.8c-.6 0-1.1.3-1.4.7l12.4 14z"
      />
    </svg>
  );
}

/** White Apple logo — App Store badge mark. */
function AppleMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 28"
      className={className}
      aria-hidden
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
    >
      <path d="M19.7 23.4c-.9 1.4-1.9 2.7-3.3 2.7-1.4.1-1.9-.8-3.5-.8s-2.2.8-3.5.8c-1.4 0-2.5-1.5-3.4-2.8C4.1 20.7 3 15.9 4.9 12.6c.9-1.7 2.6-2.7 4.4-2.7 1.4 0 2.7.9 3.5.9.8 0 2.3-1.1 3.9-1 1.1 0 2.7.4 3.8 1.8-3.3 1.9-2.8 6.6.7 8.1-.5 1.1-1 2.2-1.5 3.7zM15.9 4.5c.8-1 1.3-2.3 1.1-3.7-1.1.1-2.4.8-3.2 1.7-.7.8-1.4 2.2-1.2 3.5 1.2.1 2.4-.6 3.3-1.5z" />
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
  /** Official App Store badge keeps sentence case on the top line. */
  sublabelUppercase?: boolean;
  children: React.ReactNode;
};

function StoreBadge({
  href,
  label,
  sublabel,
  ready,
  sublabelUppercase = true,
  children,
}: BadgeProps) {
  const className =
    "inline-flex h-[52px] min-w-[168px] items-center gap-3 rounded-[8px] border border-white bg-black px-3.5 py-1.5 text-white shadow-none transition-opacity";

  const content = (
    <>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center text-white">
        {children}
      </span>
      <span className="flex flex-col items-start justify-center leading-none">
        <span
          className={
            sublabelUppercase
              ? "text-[9px] font-semibold tracking-[0.08em] text-white uppercase"
              : "text-[10px] font-normal tracking-[-0.01em] text-white"
          }
        >
          {sublabel}
        </span>
        <span className="mt-[3px] text-[18px] font-semibold tracking-[-0.02em] text-white">
          {label}
        </span>
      </span>
    </>
  );

  if (!ready) {
    return (
      <div
        className={`${className} cursor-default opacity-70`}
        role="status"
        aria-label={`${label}: ${sublabel}`}
      >
        {content}
      </div>
    );
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} hover:opacity-90`}
      aria-label={`${sublabel} ${label}`}
    >
      {content}
    </a>
  );
}

type AppDownloadBadgesProps = {
  tone?: "dark" | "light";
  className?: string;
  /** When false, hide the APK badge (Play + App Store only). */
  showApk?: boolean;
};

export async function AppDownloadBadges({
  className = "",
  showApk = true,
}: AppDownloadBadgesProps) {
  const t = await getTranslations("download");
  const links = getAppDownloadLinks();
  const soon = t("comingSoon");

  return (
    <div id="download" className={`flex flex-wrap items-center gap-3 ${className}`}>
      <StoreBadge
        href={links.playStore}
        label={t("playStore")}
        sublabel={links.playReady ? t("getItOn") : soon}
        ready={links.playReady}
        sublabelUppercase
      >
        <GooglePlayMark className="h-[26px] w-[24px]" />
      </StoreBadge>
      <StoreBadge
        href={links.appStore}
        label={t("appStore")}
        sublabel={links.appStoreReady ? t("downloadOn") : soon}
        ready={links.appStoreReady}
        sublabelUppercase={false}
      >
        <AppleMark className="h-[26px] w-[22px]" />
      </StoreBadge>
      {showApk ? (
        <StoreBadge
          href={links.apk}
          label={t("apk")}
          sublabel={links.apkReady ? t("direct") : soon}
          ready={links.apkReady}
          sublabelUppercase={false}
        >
          <ApkMark className="h-6 w-6" />
        </StoreBadge>
      ) : null}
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
      className="scroll-mt-20 border-t border-white/8 bg-[#070a10] text-foreground"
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
