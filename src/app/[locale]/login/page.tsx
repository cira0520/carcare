import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { ClearSessionOnLogin } from "@/components/auth/ClearSessionOnLogin";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
};

export default async function LoginPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { next } = await searchParams;
  setRequestLocale(locale);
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
      <ClearSessionOnLogin />
      <LoginForm next={next} />
    </AuthShell>
  );
}
