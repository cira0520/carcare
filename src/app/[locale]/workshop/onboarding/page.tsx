import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getPrimaryWorkshopAccess } from "@/features/workshop/access";
import { setActiveWorkshopId } from "@/features/workshop/cookies";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { onboardWorkshopAction } from "@/features/workshop/actions";
import { WORKSHOP_TYPES } from "@/lib/db/schema/workshop";
import { BrandLogo } from "@/components/landing/BrandLogo";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function WorkshopOnboardingPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const existing = await getPrimaryWorkshopAccess(user.id);
  if (existing) {
    await setActiveWorkshopId(existing.workshop.id);
    redirect(`/${locale}/workshop`);
  }

  const t = await getTranslations("workshop");

  return (
    <div className="mx-auto max-w-xl px-5 py-12">
      <BrandLogo variant="header" tone="onLight" />
      <h1 className="mt-8 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("onboarding.title")}
      </h1>
      <p className="mt-2 text-muted">{t("onboarding.subtitle")}</p>

      <WorkshopForm action={onboardWorkshopAction} className="mt-8 space-y-4">
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          <span className="text-muted">{t("onboarding.name")}</span>
          <input
            name="name"
            required
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("onboarding.type")}</span>
          <select
            name="type"
            defaultValue="auto_service"
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          >
            {WORKSHOP_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("onboarding.specializations")}</span>
          <input
            name="specializations"
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
            placeholder={t("onboarding.specializationsHint")}
          />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-muted">{t("onboarding.city")}</span>
            <input
              name="city"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="text-muted">{t("onboarding.country")}</span>
            <input
              name="country"
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
            />
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-muted">{t("onboarding.phone")}</span>
          <input
            name="phone"
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("onboarding.email")}</span>
          <input
            name="email"
            type="email"
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <label className="block text-sm">
          <span className="text-muted">{t("onboarding.description")}</span>
          <textarea
            name="description"
            rows={3}
            className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
          />
        </label>
        <button
          type="submit"
          className="rounded bg-accent px-4 py-2.5 text-sm font-semibold text-white"
        >
          {t("onboarding.submit")}
        </button>
      </WorkshopForm>
    </div>
  );
}
