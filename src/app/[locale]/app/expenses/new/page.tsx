import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { ExpenseForm } from "@/features/expenses/ExpenseForm";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function NewExpensePage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicles = await listVehiclesForUser(user.id);
  const t = await getTranslations("expenses");

  return (
    <div>
      <Link
        href="/app/expenses"
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("back")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("createTitle")}
      </h1>
      <p className="mt-2 text-muted">{t("createSubtitle")}</p>
      <div className="mt-8">
        {vehicles.length === 0 ? (
          <p className="text-sm text-muted">
            {t("needVehicle")}{" "}
            <Link href="/app/vehicles/new" className="font-medium text-accent underline">
              {t("addVehicle")}
            </Link>
          </p>
        ) : (
          <ExpenseForm
            mode="create"
            vehicles={vehicles.map((v) => ({
              id: v.id,
              make: v.make,
              model: v.model,
            }))}
          />
        )}
      </div>
    </div>
  );
}
