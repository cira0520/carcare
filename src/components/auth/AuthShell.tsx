import { BrandLogo } from "@/components/landing/BrandLogo";

type AuthShellProps = {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  /** Wider layout for multi-section company forms */
  wide?: boolean;
  eyebrow?: string;
};

export async function AuthShell({
  title,
  subtitle,
  children,
  wide = false,
  eyebrow,
}: AuthShellProps) {
  const showHeader = Boolean(eyebrow || title || subtitle);

  return (
    <div className="relative min-h-screen overflow-hidden app-shell-bg text-foreground">
      <div
        className="absolute -right-20 top-10 -z-10 h-72 w-72 rounded-full bg-accent/20 blur-[90px]"
        aria-hidden
      />
      <div
        className="absolute -left-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-blue-500/10 blur-[80px]"
        aria-hidden
      />

      <div
        className={`mx-auto flex min-h-screen flex-col justify-center px-5 py-10 md:py-14 ${
          wide ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="auth-enter mb-7 flex justify-center">
          <BrandLogo variant="header" tone="onDark" />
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
            className={
              showHeader ? "auth-enter-delay-2 mt-6" : "auth-enter-delay-2"
            }
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
