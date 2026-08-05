import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getPrimaryWorkshopAccess } from "@/features/workshop/access";
import { setActiveWorkshopId } from "@/features/workshop/cookies";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { onboardWorkshopAction } from "@/features/workshop/actions";
import { WORKSHOP_TYPES } from "@/lib/db/schema/workshop";
import { AuthShell } from "@/components/auth/AuthShell";
import { WorkshopCompanyRequirements } from "@/components/auth/WorkshopCompanyRequirements";

type PageProps = {
  params: Promise<{ locale: string }>;
};

const fieldClass =
  "mt-1.5 w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:border-accent";

export default async function WorkshopOnboardingPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login?next=/workshop/onboarding`);

  const existing = await getPrimaryWorkshopAccess(user.id);
  if (existing) {
    await setActiveWorkshopId(existing.workshop.id);
    redirect(`/${locale}/workshop`);
  }

  const t = await getTranslations("workshop");

  return (
    <AuthShell
      wide
      eyebrow={t("onboarding.eyebrow")}
      title={t("onboarding.title")}
      subtitle={t("onboarding.subtitle")}
    >
      <WorkshopForm action={onboardWorkshopAction} className="space-y-6">
        <input type="hidden" name="locale" value={locale} />

        <WorkshopCompanyRequirements variant="onboarding" />

        <section className="space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("onboarding.sectionCompany")}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {t("onboarding.sectionCompanyHint")}
            </p>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.name")}
              <span className="ml-1 text-accent">*</span>
            </span>
            <input
              name="name"
              required
              maxLength={160}
              placeholder={t("onboarding.namePlaceholder")}
              className={fieldClass}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-foreground">
                {t("onboarding.taxId")}
                <span className="ml-1 text-accent">*</span>
              </span>
              <input
                name="taxId"
                required
                maxLength={40}
                placeholder={t("onboarding.taxIdPlaceholder")}
                className={fieldClass}
              />
              <span className="mt-1 block text-xs text-muted">
                {t("onboarding.taxIdHint")}
              </span>
            </label>
            <label className="block text-sm">
              <span className="font-medium text-foreground">
                {t("onboarding.companyNumber")}
                <span className="ml-1 text-accent">*</span>
              </span>
              <input
                name="companyNumber"
                required
                maxLength={40}
                placeholder={t("onboarding.companyNumberPlaceholder")}
                className={fieldClass}
              />
              <span className="mt-1 block text-xs text-muted">
                {t("onboarding.companyNumberHint")}
              </span>
            </label>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.type")}
              <span className="ml-1 text-accent">*</span>
            </span>
            <select
              name="type"
              defaultValue="auto_service"
              className={fieldClass}
            >
              {WORKSHOP_TYPES.map((type) => (
                <option key={type} value={type}>
                  {t(`types.${type}`)}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.specializations")}
            </span>
            <input
              name="specializations"
              className={fieldClass}
              placeholder={t("onboarding.specializationsHint")}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.employeeCount")}
            </span>
            <input
              name="employeeCount"
              type="number"
              min={1}
              max={5000}
              className={fieldClass}
            />
            <span className="mt-1 block text-xs text-muted">
              {t("onboarding.employeeCountHint")}
            </span>
          </label>
        </section>

        <section className="space-y-3 border-t border-border/70 pt-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("onboarding.sectionAddress")}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {t("onboarding.sectionAddressHint")}
            </p>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.address")}
              <span className="ml-1 text-accent">*</span>
            </span>
            <input
              name="address"
              required
              maxLength={255}
              placeholder={t("onboarding.addressPlaceholder")}
              className={fieldClass}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-foreground">
                {t("onboarding.city")}
                <span className="ml-1 text-accent">*</span>
              </span>
              <input name="city" required maxLength={120} className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-foreground">
                {t("onboarding.country")}
                <span className="ml-1 text-accent">*</span>
              </span>
              <input
                name="country"
                required
                maxLength={80}
                defaultValue={locale === "sr" ? "Srbija" : locale === "de" ? "Deutschland" : "Serbia"}
                className={fieldClass}
              />
            </label>
          </div>
        </section>

        <section className="space-y-3 border-t border-border/70 pt-5">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {t("onboarding.sectionContact")}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {t("onboarding.sectionContactHint")}
            </p>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.contactPerson")}
              <span className="ml-1 text-accent">*</span>
            </span>
            <input
              name="contactPerson"
              required
              maxLength={120}
              defaultValue={user.name || ""}
              placeholder={t("onboarding.contactPersonPlaceholder")}
              className={fieldClass}
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-medium text-foreground">
                {t("onboarding.phone")}
                <span className="ml-1 text-accent">*</span>
              </span>
              <input
                name="phone"
                required
                maxLength={40}
                placeholder="+381…"
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="font-medium text-foreground">
                {t("onboarding.email")}
                <span className="ml-1 text-accent">*</span>
              </span>
              <input
                name="email"
                type="email"
                required
                defaultValue={user.email}
                className={fieldClass}
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.website")}
            </span>
            <input
              name="website"
              type="url"
              placeholder="https://"
              className={fieldClass}
            />
          </label>

          <label className="block text-sm">
            <span className="font-medium text-foreground">
              {t("onboarding.description")}
            </span>
            <textarea
              name="description"
              rows={3}
              className={fieldClass}
              placeholder={t("onboarding.descriptionPlaceholder")}
            />
          </label>
        </section>

        <p className="text-xs text-muted">{t("onboarding.requiredNote")}</p>

        <button type="submit" className="btn-primary w-full sm:w-auto">
          {t("onboarding.submit")}
        </button>
      </WorkshopForm>
    </AuthShell>
  );
}
