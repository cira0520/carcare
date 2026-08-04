import { Car, Wrench } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

type RegisterPathChooserProps = {
  intent?: "driver" | "workshop" | null;
};

export async function RegisterPathChooser({
  intent,
}: RegisterPathChooserProps) {
  const t = await getTranslations("auth");
  const driverActive = intent === "driver";
  const workshopActive = intent === "workshop";
  const choosing = intent == null;

  return (
    <div className={`grid gap-3 sm:grid-cols-2 ${choosing ? "" : "mb-6"}`}>
      <Link
        href="/register?intent=driver"
        className={`auth-path-card ${driverActive ? "is-active" : ""}`}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">
          <Car className="h-5 w-5" aria-hidden />
        </span>
        <span className="mt-3 block text-sm font-semibold text-foreground">
          {t("pathDriverTitle")}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">
          {t("pathDriverHint")}
        </span>
        {choosing ? (
          <span className="auth-path-cta">
            {t("pathDriverCta")} <span aria-hidden>→</span>
          </span>
        ) : null}
      </Link>

      <Link
        href="/register?intent=workshop"
        className={`auth-path-card ${workshopActive ? "is-active" : ""}`}
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/15 text-accent">
          <Wrench className="h-5 w-5" aria-hidden />
        </span>
        <span className="mt-3 block text-sm font-semibold text-foreground">
          {t("pathWorkshopTitle")}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-muted">
          {t("pathWorkshopHint")}
        </span>
        {choosing ? (
          <span className="auth-path-cta">
            {t("pathWorkshopCta")} <span aria-hidden>→</span>
          </span>
        ) : null}
      </Link>
    </div>
  );
}
