import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listVehicles } from "@/features/workshop/service/vehicles";
import { getWorkshopAiQuota } from "@/features/workshop/ai/service";
import { WorkshopAiChat } from "@/features/workshop/ai/WorkshopAiChat";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function WorkshopAiPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const [vehicles, quota] = await Promise.all([
    listVehicles(access.workshop.id),
    getWorkshopAiQuota(access.workshop.id),
  ]);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("ai.title")}
      </h1>
      <p className="mt-2 text-muted">{t("ai.subtitle")}</p>
      <div className="mt-8 max-w-2xl">
        <WorkshopAiChat
          workshopId={access.workshop.id}
          locale={locale}
          vehicles={vehicles.map((v) => ({
            id: v.id,
            label: `${v.make} ${v.model} (${v.plate || v.year})`,
          }))}
          quotaLabel={t("ai.quota", {
            used: quota.used,
            limit: quota.limit,
          })}
        />
      </div>
    </div>
  );
}
