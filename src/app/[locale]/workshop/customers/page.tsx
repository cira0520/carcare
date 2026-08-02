import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listCustomers } from "@/features/workshop/service/customers";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { createCustomerAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function CustomersPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const customers = await listCustomers(access.workshop.id);
  const canWrite = roleHasPermission(access.role, "customers.write");

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("customers.title")}
      </h1>
      <p className="mt-2 text-muted">{t("customers.subtitle")}</p>

      {canWrite ? (
        <WorkshopForm
          action={createCustomerAction}
          className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <input
            name="firstName"
            required
            placeholder={t("customers.firstName")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="lastName"
            required
            placeholder={t("customers.lastName")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="phone"
            placeholder={t("customers.phone")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            placeholder={t("customers.email")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="sm:col-span-2 w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("customers.add")}
          </button>
        </WorkshopForm>
      ) : null}

      <ul className="mt-10 divide-y divide-border">
        {customers.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("customers.empty")}</li>
        ) : (
          customers.map((c) => (
            <li key={c.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/workshop/customers/${c.id}`}
                  className="font-medium text-foreground hover:text-accent"
                >
                  {c.firstName} {c.lastName}
                </Link>
                <p className="text-sm text-muted">
                  {[c.phone, c.email].filter(Boolean).join(" · ")}
                </p>
              </div>
              <span className="text-xs text-muted">{c.status}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
