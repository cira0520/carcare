import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound, redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import { getExpenseForUser } from "@/features/expenses/service";
import { ExpenseForm } from "@/features/expenses/ExpenseForm";

type PageProps = {
  params: Promise<{ locale: string; expenseId: string }>;
};

export default async function EditExpensePage({ params }: PageProps) {
  const { locale, expenseId } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const [expense, vehicles] = await Promise.all([
    getExpenseForUser(user.id, expenseId),
    listVehiclesForUser(user.id),
  ]);
  if (!expense) notFound();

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
        {t("editTitle")}
      </h1>
      <div className="mt-8">
        <ExpenseForm
          mode="edit"
          expense={expense}
          vehicles={vehicles.map((v) => ({
            id: v.id,
            make: v.make,
            model: v.model,
          }))}
        />
      </div>
    </div>
  );
}
