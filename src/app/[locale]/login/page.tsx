import { setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginExperience } from "@/components/auth/LoginExperience";
import { ensureBootstrapAdmin } from "@/features/admin/auth/bootstrap";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; kind?: string }>;
};

export default async function LoginPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { next, kind } = await searchParams;
  setRequestLocale(locale);
  await ensureBootstrapAdmin();

  const initialKind = kind === "admin" ? "admin" : "user";

  return (
    <AuthShell>
      <LoginExperience
        locale={locale}
        next={next}
        initialKind={initialKind}
      />
    </AuthShell>
  );
}
