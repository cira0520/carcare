import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getDashboardSummary } from "@/features/dashboard/service";
import { DashboardView } from "@/features/dashboard/DashboardView";
import { getDisplayCurrency } from "@/features/expenses/get-currency";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function AppDashboardPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const displayCurrency = await getDisplayCurrency();
  const summary = await getDashboardSummary(user.id, displayCurrency, locale);
  const displayName = user.name?.trim() || user.email.split("@")[0] || "Driver";

  return (
    <DashboardView
      summary={summary}
      userName={displayName}
      locale={locale}
    />
  );
}
