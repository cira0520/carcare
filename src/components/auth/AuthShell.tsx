import { BrandLogo } from "@/components/landing/BrandLogo";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { logoHomeForSession } from "@/lib/auth/logo-home";

type AuthShellProps = {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Wider layout for multi-section company forms */
  wide?: boolean;
  eyebrow?: string;
  /** Split branding panel (desktop login) */
  split?: boolean;
  brandHeadline?: string;
  brandBody?: string;
  brandPoints?: string[];
  footer?: React.ReactNode;
};

export async function AuthShell({
  title,
  subtitle,
  children,
  wide = false,
  eyebrow,
  split = false,
  brandHeadline,
  brandBody,
  brandPoints,
  footer,
}: AuthShellProps) {
  const user = await getSessionUser();
  const logoHref = logoHomeForSession(Boolean(user));
  const showHeader = Boolean(eyebrow || title || subtitle);

  if (!split) {
    return (
      <div className="relative min-h-screen overflow-hidden app-shell-bg text-foreground">
        <div
          className="absolute -right-20 top-10 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-[90px]"
          aria-hidden
        />
        <div
          className={`mx-auto flex min-h-screen flex-col justify-center px-5 py-10 md:py-14 ${
            wide ? "max-w-2xl" : "max-w-md"
          }`}
        >
          <div className="auth-enter mb-7 flex justify-center">
            <BrandLogo variant="header" tone="onDark" href={logoHref} />
          </div>
          <div className="auth-enter-delay-1 glass rounded-2xl p-6 shadow-[var(--shadow-soft)] md:p-8">
            {showHeader ? (
              <>
                {eyebrow ? (
                  <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
                    {eyebrow}
                  </p>
                ) : null}
                {title ? (
                  <h1
                    className={`font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground md:text-[1.7rem] ${
                      eyebrow ? "mt-2" : ""
                    }`}
                  >
                    {title}
                  </h1>
                ) : null}
                {subtitle ? (
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {subtitle}
                  </p>
                ) : null}
              </>
            ) : null}
            <div
              className={`auth-enter-delay-2 ${showHeader ? "mt-6" : ""}`}
            >
              {children}
            </div>
            {footer ? <div className="mt-6">{footer}</div> : null}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen app-shell-bg text-foreground lg:grid lg:grid-cols-2">
      <aside className="auth-split-panel relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="absolute inset-0 landing-noise opacity-[0.07]" aria-hidden />
        <div className="relative">
          <BrandLogo variant="header" tone="onDark" href={logoHref} />
          <h2 className="mt-16 max-w-md whitespace-pre-line font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-hero-ink xl:text-5xl">
            {brandHeadline}
          </h2>
          <p className="mt-4 max-w-sm text-base leading-relaxed text-hero-ink/70">
            {brandBody}
          </p>
          {brandPoints && brandPoints.length > 0 ? (
            <ul className="mt-10 space-y-3">
              {brandPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 text-sm text-hero-ink/80"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    aria-hidden
                  />
                  {point}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <p className="relative text-xs text-hero-ink/45">
          <Link href="/" className="hover:text-hero-ink/70">
            carcaredigital.com
          </Link>
        </p>
      </aside>

      <div className="flex min-h-screen flex-col justify-center px-5 py-10 md:px-10 lg:px-14 xl:px-20">
        <div className="auth-enter mb-8 flex justify-center lg:hidden">
          <BrandLogo variant="header" tone="onDark" href={logoHref} />
        </div>
        <div
          className={`auth-enter-delay-1 mx-auto w-full ${
            wide ? "max-w-xl" : "max-w-md"
          }`}
        >
          {showHeader ? (
            <>
              {eyebrow ? (
                <p className="text-xs font-semibold tracking-[0.16em] text-accent uppercase">
                  {eyebrow}
                </p>
              ) : null}
              {title ? (
                <h1
                  className={`font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground md:text-3xl ${
                    eyebrow ? "mt-2" : ""
                  }`}
                >
                  {title}
                </h1>
              ) : null}
              {subtitle ? (
                <p className="mt-2 text-sm leading-relaxed text-muted md:text-base">
                  {subtitle}
                </p>
              ) : null}
            </>
          ) : null}
          <div
            className={`auth-enter-delay-2 dash-card rounded-2xl p-6 md:p-8 ${
              showHeader ? "mt-8" : ""
            }`}
          >
            {children}
          </div>
          {footer ? <div className="mt-6 text-center">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}
