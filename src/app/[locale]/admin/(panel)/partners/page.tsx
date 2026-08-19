import { requireAdminPage } from "@/features/admin/auth/guard";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AdminPartnersForm } from "@/features/admin/AdminPartnersForm";
import { getAdminSessionUser } from "@/features/admin/auth/session";
import { can } from "@/features/admin/rbac";
import { AdminPageHeader } from "@/features/admin/ui";
import { getPartnersConfig } from "@/features/landing/partners";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
};

export default async function AdminPartnersPage({
  params,
  searchParams,
}: Props) {
  const { locale } = await params;
  const { saved, error } = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, "cms:read");
  const t = await getTranslations("admin");
  const admin = await getAdminSessionUser();
  const canEdit = Boolean(admin && can(admin.role, "cms:write"));
  const config = await getPartnersConfig();

  return (
    <div>
      <AdminPageHeader
        title={t("partnersTitle")}
        description={t("partnersSubtitle")}
      />
      <AdminPartnersForm
        locale={locale}
        canEdit={canEdit}
        items={config.items}
        saved={saved === "1"}
        error={error ?? null}
        labels={{
          addTitle: t("partnersForm.addTitle"),
          addHint: t("partnersForm.addHint"),
          name: t("partnersForm.name"),
          href: t("partnersForm.href"),
          hrefHint: t("partnersForm.hrefHint"),
          blurb: t("partnersForm.blurb"),
          blurbHint: t("partnersForm.blurbHint"),
          logo: t("partnersForm.logo"),
          logoHint: t("partnersForm.logoHint"),
          sortOrder: t("partnersForm.sortOrder"),
          enabled: t("partnersForm.enabled"),
          placementsTitle: t("partnersForm.placementsTitle"),
          placementStrip: t("partnersForm.placementStrip"),
          placementDashboard: t("partnersForm.placementDashboard"),
          placementVin: t("partnersForm.placementVin"),
          placementFooter: t("partnersForm.placementFooter"),
          add: t("partnersForm.add"),
          listTitle: t("partnersForm.listTitle"),
          empty: t("partnersForm.empty"),
          save: t("partnersForm.save"),
          delete: t("partnersForm.delete"),
          replaceLogo: t("partnersForm.replaceLogo"),
          saved: t("partnersForm.saved"),
          errorMissing: t("partnersForm.errorMissing"),
          errorUpload: t("partnersForm.errorUpload"),
        }}
      />
    </div>
  );
}
