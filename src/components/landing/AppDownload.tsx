import { getTranslations } from "next-intl/server";
import { getAppDownloadLinks } from "@/lib/app-downloads";

/** Official black Google Play badge lockup. */
function GooglePlayBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 155 46"
      width={155}
      height={46}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Get it on Google Play"
    >
      <rect
        x="0.75"
        y="0.75"
        width="153.5"
        height="44.5"
        rx="8"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.5"
      />
      {/* Multicolor Play mark */}
      <g transform="translate(14 10)">
        <path
          fill="#00A0FF"
          d="M1.05.55C.55.85.2 1.4.2 2.05v19.9c0 .65.35 1.2.85 1.5L13.1 12 1.05.55z"
        />
        <path
          fill="#FFD500"
          d="M18.55 8.85 15.2 6.95 1.05.55l12.05 11.45 5.45-3.15z"
        />
        <path
          fill="#FF3A44"
          d="M1.05 23.45 15.2 17.05l3.35-1.9-5.45-3.15L1.05 23.45z"
        />
        <path
          fill="#00F076"
          d="M18.55 15.15c.7-.4.7-1.45 0-1.85l-3.35-1.9-3.35 3.15 3.35 3.15 3.35-2.55z"
        />
      </g>
      <text
        x="50"
        y="17.5"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="8"
        fontWeight="500"
        letterSpacing="0.55"
      >
        GET IT ON
      </text>
      <text
        x="50"
        y="33"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="16.5"
        fontWeight="600"
      >
        Google Play
      </text>
    </svg>
  );
}

/** Official black App Store badge lockup. */
function AppStoreBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 155 46"
      width={155}
      height={46}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Download on the App Store"
    >
      <rect
        x="0.75"
        y="0.75"
        width="153.5"
        height="44.5"
        rx="8"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.5"
      />
      <path
        fill="#fff"
        d="M30.4 22.9c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.1-3 .9-3.7.9-.8 0-2-.8-3.3-.8-1.7 0-3.3 1-4.1 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.3 2.5 1.3-.1 1.8-.8 3.4-.8s2 .8 3.4.8c1.4 0 2.3-1.1 3.2-2.2.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.7-1-2.7-4zM27.8 14.8c.7-.9 1.2-2.1 1.1-3.4-1.1.1-2.4.8-3.2 1.7-.7.8-1.3 2.1-1.1 3.3 1.2.1 2.3-.6 3.2-1.6z"
      />
      <text
        x="46"
        y="17.5"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="8.5"
        fontWeight="400"
      >
        Download on the
      </text>
      <text
        x="46"
        y="33"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="17"
        fontWeight="600"
      >
        App Store
      </text>
    </svg>
  );
}

function ApkBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 155 46"
      width={155}
      height={46}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Download APK"
    >
      <rect
        x="0.75"
        y="0.75"
        width="153.5"
        height="44.5"
        rx="8"
        fill="#000"
        stroke="#fff"
        strokeWidth="1.5"
      />
      <g
        fill="none"
        stroke="#fff"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(18 11)"
      >
        <path d="M10 1v16" />
        <path d="m4 11 6 6 6-6" />
        <path d="M1 23h18" />
      </g>
      <text
        x="50"
        y="17.5"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="8"
        fontWeight="500"
        letterSpacing="0.45"
      >
        DIRECT DOWNLOAD
      </text>
      <text
        x="50"
        y="33"
        fill="#fff"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="16.5"
        fontWeight="600"
      >
        APK file
      </text>
    </svg>
  );
}

type BadgeLinkProps = {
  href: string;
  ready: boolean;
  label: string;
  children: React.ReactNode;
};

function BadgeLink({ href, ready, label, children }: BadgeLinkProps) {
  const className =
    "inline-block shrink-0 transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  if (!ready) {
    return (
      <span
        className={`${className} cursor-default opacity-55`}
        aria-label={`${label} — coming soon`}
      >
        {children}
      </span>
    );
  }

  const isInternal = href.startsWith("/");
  return (
    <a
      href={href}
      target={isInternal ? undefined : "_blank"}
      rel={isInternal ? undefined : "noopener noreferrer"}
      download={href.includes(".apk") ? true : undefined}
      className={className}
      aria-label={label}
    >
      {children}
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

  return (
    <div
      id="download"
      className={`flex flex-wrap items-center gap-3 ${className}`}
    >
      <BadgeLink
        href={links.playStore}
        ready={links.playReady}
        label={t("playStore")}
      >
        <GooglePlayBadge />
      </BadgeLink>
      <BadgeLink
        href={links.appStore}
        ready={links.appStoreReady}
        label={t("appStore")}
      >
        <AppStoreBadge />
      </BadgeLink>
      <BadgeLink href={links.apk} ready={links.apkReady} label={t("apk")}>
        <ApkBadge />
      </BadgeLink>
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
