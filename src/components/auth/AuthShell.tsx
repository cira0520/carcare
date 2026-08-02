import { BrandLogo } from "@/components/landing/BrandLogo";
import { getTheme } from "@/lib/theme/get-theme";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export async function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const theme = await getTheme();

  return (
    <div className="relative min-h-screen overflow-hidden text-foreground">
      <div className="absolute inset-0 -z-10 mesh-bg" aria-hidden />
      <div
        className="absolute -right-20 top-10 -z-10 h-72 w-72 rounded-full bg-accent/15 blur-[90px]"
        aria-hidden
      />
      <div
        className="absolute -left-16 bottom-0 -z-10 h-64 w-64 rounded-full bg-steel/10 blur-[80px]"
        aria-hidden
      />

      <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <div className="mb-8 flex justify-center">
          <BrandLogo
            variant="header"
            tone={theme === "dark" ? "onDark" : "onLight"}
          />
        </div>

        <div className="glass rounded-2xl p-6 shadow-[var(--shadow-soft)] md:p-8">
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
