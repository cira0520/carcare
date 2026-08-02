import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect, notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import {
  getCustomer,
  countCustomerVehicles,
} from "@/features/workshop/service/customers";
import { listVehicles } from "@/features/workshop/service/vehicles";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { updateCustomerAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
};

export default async function CustomerDetailPage({ params }: PageProps) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const customer = await getCustomer(access.workshop.id, id);
  if (!customer) notFound();

  const t = await getTranslations("workshop");
  const [vehicles, vehicleCount] = await Promise.all([
    listVehicles(access.workshop.id, customer.id),
    countCustomerVehicles(access.workshop.id, customer.id),
  ]);
  const canWrite = roleHasPermission(access.role, "customers.write");

  return (
    <div>
      <Link
        href="/workshop/customers"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("customers.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {customer.firstName} {customer.lastName}
      </h1>
      <p className="mt-1 text-sm text-muted">
        {t("customers.vehicleCount", { count: vehicleCount })}
      </p>

      {canWrite ? (
        <WorkshopForm
          action={updateCustomerAction}
          className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <input type="hidden" name="customerId" value={customer.id} />
          <input
            name="firstName"
            required
            defaultValue={customer.firstName}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="lastName"
            required
            defaultValue={customer.lastName}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="phone"
            defaultValue={customer.phone || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            defaultValue={customer.email || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="whatsappPhone"
            defaultValue={customer.whatsappPhone || ""}
            placeholder="WhatsApp"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="viberPhone"
            defaultValue={customer.viberPhone || ""}
            placeholder="Viber"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            name="preferredChannel"
            defaultValue={customer.preferredChannel || "whatsapp"}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="whatsapp">whatsapp</option>
            <option value="email">email</option>
            <option value="viber">viber</option>
            <option value="push">push</option>
            <option value="sms">sms</option>
          </select>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              name="marketingConsent"
              defaultChecked={customer.marketingConsent}
            />
            Marketing consent
          </label>
          <label className="flex items-center gap-2 text-sm text-muted">
            <input
              type="checkbox"
              name="transactionalConsent"
              defaultChecked={customer.transactionalConsent}
            />
            Transactional messages
          </label>
          <input
            name="address"
            defaultValue={customer.address || ""}
            placeholder={t("customers.address")}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <div className="sm:col-span-2">
            <Link
              href={`/workshop/communications/compose?customerId=${customer.id}`}
              className="text-sm font-medium text-accent hover:underline"
            >
              Send message
            </Link>
          </div>
          <textarea
            name="notes"
            defaultValue={customer.notes || ""}
            placeholder={t("customers.notes")}
            rows={2}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="w-fit rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("save")}
          </button>
        </WorkshopForm>
      ) : null}

      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t("vehicles.title")}</h2>
          {roleHasPermission(access.role, "vehicles.write") ? (
            <Link
              href={`/workshop/vehicles?customerId=${customer.id}`}
              className="text-sm font-medium text-accent hover:underline"
            >
              {t("vehicles.add")}
            </Link>
          ) : null}
        </div>
        <ul className="mt-4 divide-y divide-border">
          {vehicles.map((v) => (
            <li key={v.id} className="py-3">
              <Link
                href={`/workshop/vehicles/${v.id}`}
                className="font-medium hover:text-accent"
              >
                {v.make} {v.model} ({v.year})
              </Link>
              <p className="text-sm text-muted">
                {[v.plate, v.vin].filter(Boolean).join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
