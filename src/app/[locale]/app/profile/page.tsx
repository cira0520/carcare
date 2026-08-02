import { eq } from "drizzle-orm";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { getSessionUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ProfilePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations("profile");
  const db = await getDb();
  const rows = await db
    .select()
    .from(users)
    .where(eq(users.id, sessionUser.id))
    .limit(1);
  const profile = rows[0] ?? sessionUser;

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("title")}
      </h1>
      <p className="mt-2 text-muted">{t("subtitle")}</p>
      <div className="mt-8">
        <ProfileForm
          email={profile.email}
          name={profile.name}
          locale={profile.locale}
          theme={"theme" in profile ? profile.theme : sessionUser.theme}
          plan={"plan" in profile ? profile.plan : sessionUser.plan}
          phone={"phone" in profile ? profile.phone : null}
          preferredReminderChannel={
            "preferredReminderChannel" in profile
              ? profile.preferredReminderChannel
              : "email"
          }
          notifyEmail={
            "notifyEmail" in profile ? Boolean(profile.notifyEmail) : true
          }
          notifyWhatsapp={
            "notifyWhatsapp" in profile
              ? Boolean(profile.notifyWhatsapp)
              : false
          }
          notifyViber={
            "notifyViber" in profile ? Boolean(profile.notifyViber) : false
          }
        />
      </div>
    </div>
  );
}
