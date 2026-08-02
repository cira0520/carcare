import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listWorkOrders } from "@/features/workshop/service/work-orders";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ day?: string }>;
};

function parseDay(raw?: string): Date {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const d = new Date(`${raw}T12:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

function toDayString(d: Date) {
  return d.toISOString().slice(0, 10);
}

function shiftDay(d: Date, delta: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + delta);
  return next;
}

export default async function CalendarPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const day = parseDay(sp.day);
  const dayStr = toDayString(day);
  const orders = await listWorkOrders(access.workshop.id, { day });

  const prev = toDayString(shiftDay(day, -1));
  const next = toDayString(shiftDay(day, 1));

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("calendar.title")}
      </h1>
      <p className="mt-2 text-muted">{t("calendar.subtitle")}</p>

      <div className="mt-6 flex items-center gap-4">
        <Link
          href={`/workshop/calendar?day=${prev}`}
          className="text-sm font-medium text-accent hover:underline"
        >
          ← {t("calendar.prev")}
        </Link>
        <p className="font-semibold text-foreground">{dayStr}</p>
        <Link
          href={`/workshop/calendar?day=${next}`}
          className="text-sm font-medium text-accent hover:underline"
        >
          {t("calendar.next")} →
        </Link>
      </div>

      <p className="mt-2 text-xs text-muted">{t("calendar.weekMonthStub")}</p>

      <ul className="mt-8 divide-y divide-border">
        {orders.length === 0 ? (
          <li className="py-4 text-sm text-muted">{t("calendar.empty")}</li>
        ) : (
          orders.map((wo) => (
            <li key={wo.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/workshop/work-orders/${wo.id}`}
                  className="font-medium hover:text-accent"
                >
                  {wo.number}
                </Link>
                <p className="text-sm text-muted line-clamp-1">{wo.problem}</p>
              </div>
              <span className="text-xs uppercase text-muted">{wo.status}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
