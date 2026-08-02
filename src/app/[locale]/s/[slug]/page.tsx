import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import {
  countCompletedRepairs,
  getWorkshopBySlug,
} from "@/features/workshop/service/workshops";
import {
  listPublishedReviews,
  listWorkshopPhotos,
} from "@/features/workshop/service/reviews";
import { BrandLogo } from "@/components/landing/BrandLogo";
import { Link } from "@/i18n/navigation";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export default async function PublicWorkshopPage({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const workshop = await getWorkshopBySlug(slug);
  if (!workshop) notFound();

  const t = await getTranslations("workshop");
  const [repairs, reviews, photos] = await Promise.all([
    countCompletedRepairs(workshop.id),
    listPublishedReviews(workshop.id),
    listWorkshopPhotos(workshop.id),
  ]);

  let hours: unknown = null;
  if (workshop.hoursJson) {
    try {
      hours = JSON.parse(workshop.hoursJson);
    } catch {
      hours = workshop.hoursJson;
    }
  }

  const avg =
    reviews.length > 0
      ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
      : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-5 py-4">
          <BrandLogo variant="header" tone="onLight" />
          <Link href="/" className="text-sm text-muted hover:text-foreground">
            CarCare Digital
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-12">
        {workshop.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={workshop.logoUrl}
            alt=""
            className="mb-6 h-16 w-auto object-contain"
          />
        ) : null}
        <p className="text-xs font-semibold tracking-[0.14em] text-accent uppercase">
          {t(`types.${workshop.type}` as "types.auto_service")}
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-semibold tracking-tight text-foreground">
          {workshop.name}
        </h1>
        {workshop.description ? (
          <p className="mt-4 text-muted">{workshop.description}</p>
        ) : null}

        <dl className="mt-8 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted">{t("public.contact")}</dt>
            <dd className="mt-1 space-y-1 text-foreground">
              {workshop.phone ? <p>{workshop.phone}</p> : null}
              {workshop.email ? <p>{workshop.email}</p> : null}
              {workshop.website ? (
                <a
                  href={workshop.website}
                  className="text-accent hover:underline"
                  rel="noreferrer"
                  target="_blank"
                >
                  {workshop.website}
                </a>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t("public.location")}</dt>
            <dd className="mt-1 text-foreground">
              {[workshop.address, workshop.city, workshop.country]
                .filter(Boolean)
                .join(", ") || "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">{t("public.repairs")}</dt>
            <dd className="mt-1 text-2xl font-semibold">{repairs}</dd>
          </div>
          <div>
            <dt className="text-muted">{t("public.rating")}</dt>
            <dd className="mt-1 text-2xl font-semibold">
              {avg != null ? `${avg.toFixed(1)} / 5` : "—"}
            </dd>
          </div>
        </dl>

        {workshop.specializations ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold">{t("public.services")}</h2>
            <p className="mt-2 text-sm text-muted">{workshop.specializations}</p>
          </section>
        ) : null}

        {hours ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold">{t("public.hours")}</h2>
            <pre className="mt-2 whitespace-pre-wrap text-sm text-muted">
              {typeof hours === "string" ? hours : JSON.stringify(hours, null, 2)}
            </pre>
          </section>
        ) : null}

        {photos.length > 0 ? (
          <section className="mt-10">
            <h2 className="text-lg font-semibold">{t("public.photos")}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {photos.map((p: { id: string; url: string; caption: string | null }) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.id}
                  src={p.url}
                  alt={p.caption || ""}
                  className="h-40 w-full object-cover"
                />
              ))}
            </div>
          </section>
        ) : null}

        <section className="mt-10">
          <h2 className="text-lg font-semibold">{t("public.reviews")}</h2>
          {reviews.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{t("public.noReviews")}</p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {reviews.map((r) => (
                <li key={r.id} className="py-3">
                  <p className="font-medium">
                    {r.authorName} · {r.rating}/5
                  </p>
                  {r.comment ? (
                    <p className="text-sm text-muted">{r.comment}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}
