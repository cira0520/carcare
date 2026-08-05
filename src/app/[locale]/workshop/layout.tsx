import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopOrNull } from "@/features/workshop/resolve";
import { WorkshopShell } from "@/features/workshop/WorkshopShell";
import { IdleSessionGuard } from "@/components/auth/IdleSessionGuard";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function WorkshopLayout({
  children,
  params,
}: LayoutProps) {
  const { locale } = await params;
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  // Onboarding has its own minimal chrome
  const access = await resolveWorkshopOrNull(user.id);
  if (!access) {
    return (
      <>
        <IdleSessionGuard />
        {children}
      </>
    );
  }

  return (
    <>
      <IdleSessionGuard />
      <WorkshopShell workshop={access.workshop} role={access.role}>
        {children}
      </WorkshopShell>
    </>
  );
}
