import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listCustomers } from "@/features/workshop/service/customers";
import { listVehicles } from "@/features/workshop/service/vehicles";
import { listTemplates } from "@/features/communications/service/templates";
import { CommForm } from "@/features/communications/CommForm";
import { CommAiAssist } from "@/features/communications/CommAiAssist";
import { sendMessageAction } from "@/features/communications/actions";
import { COMM_CHANNELS } from "@/lib/db/schema/communications";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ customerId?: string }>;
};

export default async function ComposePage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("communications");
  const [customers, vehicles, templates] = await Promise.all([
    listCustomers(access.workshop.id),
    listVehicles(access.workshop.id),
    listTemplates(access.workshop.id),
  ]);

  const defaultBody = templates[0]?.body || "";

  return (
    <div>
      <Link
        href="/workshop/communications"
        className="text-sm text-muted hover:text-foreground"
      >
        ← {t("hub.title")}
      </Link>
      <h1 className="mt-4 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("compose.title")}
      </h1>
      <p className="mt-2 text-muted">{t("compose.subtitle")}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
        <CommForm action={sendMessageAction} className="space-y-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <label className="block text-sm">
            <span className="text-muted">{t("compose.customers")}</span>
            <select
              name="customerId"
              required
              defaultValue={sp.customerId || ""}
              className="mt-1 w-full rounded border border-border bg-background px-3 py-2"
            >
              <option value="">{t("compose.selectCustomer")}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-muted">{t("compose.groupHint")}</p>
          <input
            name="customerIds"
            placeholder={t("compose.groupPlaceholder")}
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            name="vehicleId"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="">{t("compose.optionalVehicle")}</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.make} {v.model} ({v.plate || v.year})
              </option>
            ))}
          </select>
          <select
            name="channel"
            defaultValue="auto"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          >
            <option value="auto">{t("compose.channelAuto")}</option>
            {COMM_CHANNELS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <input
            name="subject"
            placeholder={t("compose.subject")}
            defaultValue={templates[0]?.subject || ""}
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            name="body"
            required
            rows={8}
            defaultValue={defaultBody}
            placeholder={t("compose.body")}
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="scheduledAt"
            type="datetime-local"
            className="w-full rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" name="isMarketing" />
            {t("compose.marketing")}
          </label>
          <button
            type="submit"
            className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("compose.send")}
          </button>
        </CommForm>

        <CommAiAssist workshopId={access.workshop.id} locale={locale} />
      </div>
    </div>
  );
}
