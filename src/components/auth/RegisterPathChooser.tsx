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
        className={`rounded-xl border px-4 py-4 transition-colors ${
          driverActive
            ? "border-accent bg-accent/10 shadow-[var(--shadow-soft)]"
            : choosing
              ? "border-border bg-background/60 hover:border-accent/50 hover:bg-accent/5"
              : "border-border bg-background/50 hover:border-accent/40"
        }`}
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
          <span className="mt-3 inline-block text-xs font-semibold text-accent">
            {t("pathDriverCta")} →
          </span>
        ) : null}
      </Link>

      <Link
        href="/register?intent=workshop"
        className={`rounded-xl border px-4 py-4 transition-colors ${
          workshopActive
            ? "border-accent bg-accent/10 shadow-[var(--shadow-soft)]"
            : choosing
              ? "border-border bg-background/60 hover:border-accent/50 hover:bg-accent/5"
              : "border-border bg-background/50 hover:border-accent/40"
        }`}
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
          <span className="mt-3 inline-block text-xs font-semibold text-accent">
            {t("pathWorkshopCta")} →
          </span>
        ) : null}
      </Link>
    </div>
  );
}
