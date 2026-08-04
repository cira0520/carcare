import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminSecuritySettings } from "@/features/admin/AdminSecuritySettings";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { AdminPageHeader } from "@/features/admin/ui";
import { redirect } from "next/navigation";

type Props = { params: Promise<{ locale: string }> };

export default async function AdminSettingsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);
  const admin = await getAdminSessionUser();
  if (!admin) {
    redirect(`/api/admin/session/clear?locale=${encodeURIComponent(locale)}`);
  }
  const t = await getTranslations("admin");

  return (
    <div className="max-w-xl">
      <AdminPageHeader
        title={t("settingsTitle")}
        description={t("settingsSubtitle")}
      />
      <AdminSecuritySettings totpEnabled={admin.totpEnabled} />
    </div>
  );
}
