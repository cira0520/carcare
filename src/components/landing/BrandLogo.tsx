import { Link } from "@/i18n/navigation";

type BrandLogoProps = {
  variant?: "header" | "hero" | "footer";
  /** onDark = hero/header over photo; onLight = auth / light pages */
  tone?: "onDark" | "onLight";
  className?: string;
  /** Logo destination — default `/` (marketing). App shells pass `/app`, etc. */
  href?: string;
};

function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="10"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 24.5h21c.8 0 1.5-.7 1.5-1.5v-.6c0-.5-.2-1-.6-1.3l-3.2-2.4c-.4-.3-.9-.5-1.4-.5h-2.1l-2.3-3.2c-.5-.7-1.3-1.1-2.2-1.1H16c-.9 0-1.7.4-2.2 1.1l-2.3 3.2H11c-.5 0-1 .2-1.4.5L8.2 20.7c-.4.3-.7.8-.7 1.3v.6c0 .8.7 1.5 1.5 1.5Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M16.2 15.2h5.8l1.7 2.6H14.4l1.8-2.6Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <circle cx="14.2" cy="24.5" r="2.15" fill="currentColor" />
      <circle cx="25.8" cy="24.5" r="2.15" fill="currentColor" />
      <circle cx="30.8" cy="11.2" r="2.4" className="fill-accent" />
      <circle
        cx="30.8"
        cy="11.2"
        r="1"
        className="fill-hero-ink"
        fillOpacity="0.9"
      />
    </svg>
  );
}

export function BrandLogo({
  variant = "header",
  tone = "onDark",
  className = "",
  href = "/",
}: BrandLogoProps) {
  const ink = tone === "onDark" ? "text-hero-ink" : "text-foreground";

  if (variant === "hero") {
    return (
      <div className={`inline-flex items-center gap-3 sm:gap-5 ${className}`}>
        <LogoMark
          className={`h-11 w-11 sm:h-[4.25rem] sm:w-[4.25rem] md:h-[4.75rem] md:w-[4.75rem] ${ink}`}
        />
        <span className="flex flex-col leading-none">
          <span
            className={`font-[family-name:var(--font-display)] text-[1.75rem] font-semibold tracking-[-0.03em] sm:text-5xl md:text-[3.35rem] ${ink}`}
          >
            CarCare
          </span>
          <span className="mt-1 text-sm font-semibold tracking-[0.18em] text-accent uppercase sm:mt-1.5 sm:text-lg md:text-xl">
            Digital
          </span>
        </span>
      </div>
    );
  }

  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2.5 ${className}`}
      aria-label="CarCare Digital"
    >
      <LogoMark className={`h-9 w-9 ${ink}`} />
      <span
        className={`font-[family-name:var(--font-display)] text-base font-semibold tracking-tight sm:text-lg md:text-xl ${ink}`}
      >
        CarCare
        <span className="ml-1 font-medium text-accent sm:ml-1.5">Digital</span>
      </span>
    </Link>
  );
}
