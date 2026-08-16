import { getTranslations } from "next-intl/server";
import { getAppDownloadLinks } from "@/lib/app-downloads";
import { Reveal } from "@/components/ui/Reveal";
import {
  LayoutDashboard,
  History,
  Wrench,
  Sparkles,
  QrCode,
} from "lucide-react";

/** Official black Google Play badge (Get it on Google Play). */
function GooglePlayBadge({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/stores/google-play-badge.svg"
      alt="Get it on Google Play"
      width={155}
      height={46}
      className={`h-[46px] w-auto ${className}`.trim()}
      decoding="async"
    />
  );
}

/** Official black App Store badge (Download on the App Store). */
function AppStoreBadge({ className = "" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/images/stores/app-store-badge.svg"
      alt="Download on the App Store"
      width={138}
      height={46}
      className={`h-[46px] w-auto ${className}`.trim()}
      decoding="async"
    />
  );
}

/** Matching black APK download badge (not a store brand mark). */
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
        stroke="#A6A6A6"
        strokeWidth="1"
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
    "inline-flex h-[46px] shrink-0 items-center transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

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

const JOURNEY_ICONS = [
  LayoutDashboard,
  History,
  Wrench,
  Sparkles,
  QrCode,
] as const;

export async function AppDownloadSection() {
  const t = await getTranslations("download");
  const links = getAppDownloadLinks();
  const anyReady = links.playReady || links.appStoreReady || links.apkReady;
  const journey = t.raw("journey") as { title: string; body: string }[];

  return (
    <section
      id="get-app"
      className="scroll-mt-20 border-t border-border/80 landing-section"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-20">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted md:text-lg">
            {anyReady ? t("subtitle") : t("subtitleSoon")}
          </p>
        </Reveal>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {journey.map((step, index) => {
            const Icon = JOURNEY_ICONS[index] ?? LayoutDashboard;
            return (
              <Reveal
                key={step.title}
                as="li"
                delay={index * 60}
                className="hover-glow landing-card flex flex-col rounded-2xl p-4"
              >
                <span className="feature-icon inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border/70 bg-surface-elevated text-accent">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                </span>
                <p className="mt-3 text-[11px] font-semibold tracking-[0.14em] text-accent uppercase">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-1 font-[family-name:var(--font-display)] text-base font-semibold">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.body}
                </p>
              </Reveal>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-sm text-muted">{t("journeyNote")}</p>
          <AppDownloadBadges />
        </div>
      </div>
    </section>
  );
}
