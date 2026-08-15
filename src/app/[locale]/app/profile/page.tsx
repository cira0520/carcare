import { eq } from "drizzle-orm";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { Surface } from "@/components/ui/Surface";
import { getSessionUser } from "@/lib/auth/session";
import { getChannelProvider } from "@/features/communications/channels/registry";
import { getDb } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

type PageProps = {
  params: Promise<{ locale: string }>;
};

async function loadProfile(userId: string) {
  const db = await getDb();
  try {
    const rows = await db
      .select({
        email: users.email,
        name: users.name,
        locale: users.locale,
        theme: users.theme,
        plan: users.plan,
        phone: users.phone,
        preferredReminderChannel: users.preferredReminderChannel,
        notifyEmail: users.notifyEmail,
        notifyWhatsapp: users.notifyWhatsapp,
        notifyViber: users.notifyViber,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return rows[0] ?? null;
  } catch {
    // Pre-migration DBs may lack reminder-channel columns.
    const rows = await db
      .select({
        email: users.email,
        name: users.name,
        locale: users.locale,
        theme: users.theme,
        plan: users.plan,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return {
      ...row,
      phone: null as string | null,
      preferredReminderChannel: "email",
      notifyEmail: true,
      notifyWhatsapp: false,
      notifyViber: false,
    };
  }
}

export default async function ProfilePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations("profile");
  const profile = (await loadProfile(sessionUser.id)) ?? sessionUser;

  return (
    <div>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <Surface className="max-w-xl" tone="glass">
        <ProfileForm
          email={profile.email}
          name={profile.name}
          locale={profile.locale}
          plan={"plan" in profile ? String(profile.plan) : sessionUser.plan}
          phone={"phone" in profile ? profile.phone : null}
          preferredReminderChannel={
            "preferredReminderChannel" in profile
              ? String(profile.preferredReminderChannel)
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
          availableChannels={{
            whatsapp: Boolean(
              getChannelProvider("whatsapp")?.isConfigured(),
            ),
            viber: Boolean(getChannelProvider("viber")?.isConfigured()),
          }}
        />
        <p className="mt-4 text-sm text-muted">
          <a
            href={`/${locale}/app/notifications`}
            className="font-medium text-accent hover:underline"
          >
            {t("notifications")} →
          </a>
        </p>
      </Surface>
    </div>
  );
}
