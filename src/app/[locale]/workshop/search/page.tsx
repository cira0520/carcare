import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { searchWorkshop } from "@/features/workshop/search";

type PageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
};

export default async function WorkshopSearchPage({
  params,
  searchParams,
}: PageProps) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const q = sp.q?.trim() || "";
  const hits = q.length >= 2 ? await searchWorkshop(access.workshop.id, q) : [];

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("search.title")}
      </h1>
      <p className="mt-2 text-muted">{t("search.subtitle")}</p>

      <form className="mt-6 flex max-w-xl gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder={t("search.placeholder")}
          className="flex-1 rounded border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
        >
          {t("search.submit")}
        </button>
      </form>

      <ul className="mt-8 divide-y divide-border">
        {q.length > 0 && q.length < 2 ? (
          <li className="py-4 text-sm text-muted">{t("search.tooShort")}</li>
        ) : hits.length === 0 && q.length >= 2 ? (
          <li className="py-4 text-sm text-muted">{t("search.empty")}</li>
        ) : (
          hits.map((hit) => (
            <li key={`${hit.type}-${hit.id}`} className="py-3">
              <p className="text-xs uppercase text-muted">{hit.type}</p>
              <Link
                href={hit.href}
                className="font-medium text-foreground hover:text-accent"
              >
                {hit.title}
              </Link>
              {hit.subtitle ? (
                <p className="text-sm text-muted">{hit.subtitle}</p>
              ) : null}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
