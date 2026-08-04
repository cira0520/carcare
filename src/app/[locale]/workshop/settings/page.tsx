import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import {
  updateWorkshopSettingsAction,
  createReviewAction,
} from "@/features/workshop/actions";
import { WORKSHOP_TYPES } from "@/lib/db/schema/workshop";
import { listAllReviews } from "@/features/workshop/service/reviews";
import { roleHasPermission } from "@/features/workshop/rbac";
import { Link } from "@/i18n/navigation";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SettingsPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const w = access.workshop;
  const t = await getTranslations("workshop");
  const canWrite = roleHasPermission(access.role, "settings.write");
  const canReviews = roleHasPermission(access.role, "reviews.write");
  const reviews = await listAllReviews(w.id);

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("settings.title")}
      </h1>
      <p className="mt-2 text-muted">{t("settings.subtitle")}</p>
      <p className="mt-2 text-sm">
        <Link href={`/s/${w.slug}`} className="text-accent hover:underline">
          {t("nav.publicProfile")}
        </Link>
      </p>

      {canWrite ? (
        <WorkshopForm
          action={updateWorkshopSettingsAction}
          className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-2"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={w.id} />
          <input
            name="name"
            required
            defaultValue={w.name}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            name="type"
            defaultValue={w.type}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            {WORKSHOP_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`types.${type}`)}
              </option>
            ))}
          </select>
          <input
            name="specializations"
            defaultValue={w.specializations || ""}
            placeholder={t("onboarding.specializations")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="taxId"
            defaultValue={w.taxId || ""}
            placeholder={t("onboarding.taxId")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="companyNumber"
            defaultValue={w.companyNumber || ""}
            placeholder={t("onboarding.companyNumber")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="phone"
            defaultValue={w.phone || ""}
            placeholder={t("onboarding.phone")}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="email"
            type="email"
            defaultValue={w.email || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="website"
            defaultValue={w.website || ""}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="address"
            defaultValue={w.address || ""}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="city"
            defaultValue={w.city || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <input
            name="country"
            defaultValue={w.country || ""}
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            name="hoursJson"
            defaultValue={w.hoursJson || ""}
            placeholder={t("settings.hoursHint")}
            rows={2}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <textarea
            name="description"
            defaultValue={w.description || ""}
            rows={3}
            className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="btn-primary w-fit"
          >
            {t("save")}
          </button>
        </WorkshopForm>
      ) : null}

      {canReviews ? (
        <section className="mt-12 max-w-2xl">
          <h2 className="text-lg font-semibold">{t("settings.reviews")}</h2>
          <WorkshopForm
            action={createReviewAction}
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="workshopId" value={w.id} />
            <input
              name="authorName"
              required
              placeholder={t("settings.reviewAuthor")}
              className="rounded border border-border bg-background px-3 py-2 text-sm"
            />
            <input
              name="rating"
              type="number"
              min={1}
              max={5}
              defaultValue={5}
              className="rounded border border-border bg-background px-3 py-2 text-sm"
            />
            <textarea
              name="comment"
              rows={2}
              placeholder={t("settings.reviewComment")}
              className="sm:col-span-2 rounded border border-border bg-background px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="btn-primary w-fit"
            >
              {t("settings.addReview")}
            </button>
          </WorkshopForm>
          <ul className="mt-6 divide-y divide-border">
            {reviews.map((r) => (
              <li key={r.id} className="py-3 text-sm">
                <p className="font-medium">
                  {r.authorName} · {r.rating}/5
                </p>
                <p className="text-muted">{r.comment}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
