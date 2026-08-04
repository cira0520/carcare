import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { RegisterPathChooser } from "@/components/auth/RegisterPathChooser";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ intent?: string }>;
};

export default async function RegisterPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { intent: rawIntent } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  const intent =
    rawIntent === "workshop"
      ? "workshop"
      : rawIntent === "driver"
        ? "driver"
        : null;

  if (!intent) {
    return (
      <AuthShell
        wide
        eyebrow={t("choosePathEyebrow")}
        title={t("choosePathTitle")}
        subtitle={t("choosePathSubtitle")}
      >
        <RegisterPathChooser intent={intent} />
        <p className="mt-2 text-center text-xs leading-relaxed text-muted">
          {t("demoHint")}
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      wide
      eyebrow={t("registerEyebrow")}
      title={
        intent === "workshop"
          ? t("registerWorkshopTitle")
          : t("registerDriverTitle")
      }
      subtitle={
        intent === "workshop"
          ? t("registerWorkshopSubtitle")
          : t("registerDriverSubtitle")
      }
    >
      <RegisterPathChooser intent={intent} />
      <RegisterForm intent={intent} />
    </AuthShell>
  );
}
