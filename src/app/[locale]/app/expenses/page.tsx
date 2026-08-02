import { setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { listVehiclesForUser } from "@/features/vehicles/service";
import {
  getDisplayCurrency,
  getExpenseAnalytics,
  listExpensesForUser,
} from "@/features/expenses";
import { ExpensesDashboard } from "@/features/expenses/ExpensesDashboard";
import { isCurrency } from "@/features/expenses/currency";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ vehicle?: string }>;
};

export default async function ExpensesPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const { vehicle: vehicleId } = await searchParams;
  setRequestLocale(locale);

  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const displayCurrency = await getDisplayCurrency();
  const vehicles = await listVehiclesForUser(user.id);
  const selected =
    vehicleId && vehicles.some((v) => v.id === vehicleId) ? vehicleId : undefined;

  const [analytics, expenses] = await Promise.all([
    getExpenseAnalytics(user.id, {
      displayCurrency,
      vehicleId: selected,
      locale,
    }),
    listExpensesForUser(user.id, { vehicleId: selected }),
  ]);

  return (
    <ExpensesDashboard
      locale={locale}
      analytics={analytics}
      expenses={expenses}
      vehicles={vehicles.map((v) => ({
        id: v.id,
        make: v.make,
        model: v.model,
      }))}
      selectedVehicleId={selected}
      displayCurrency={isCurrency(displayCurrency) ? displayCurrency : "EUR"}
    />
  );
}
