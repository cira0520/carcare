import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { destroySession } from "@/lib/auth/session";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; reauth?: string }>;
};

export default async function LoginPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { next, reauth } = await searchParams;
  setRequestLocale(locale);

  // Explicit re-auth from header "Sign in": clear any leftover session first
  // so the form never silently resumes an open account.
  if (reauth === "1" || reauth === "true") {
    await destroySession();
  }

  const t = await getTranslations("auth");
  const workshopNext = Boolean(next?.includes("workshop"));

  return (
    <AuthShell
      eyebrow={t("loginEyebrow")}
      title={t("loginTitle")}
      subtitle={
        workshopNext ? t("loginWorkshopSubtitle") : t("loginSubtitle")
      }
    >
      <LoginForm next={next} />
    </AuthShell>
  );
}
