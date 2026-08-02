import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getOwnerPassportState } from "@/features/passport/service";
import { PassportManageView } from "@/features/passport/PassportManageView";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function VehiclePassportManagePage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const state = await getOwnerPassportState(user.id, id, locale);
  if (!state) notFound();

  await getTranslations("passport");

  return <PassportManageView locale={locale} state={state} />;
}
