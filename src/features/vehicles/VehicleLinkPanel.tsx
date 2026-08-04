import { getTranslations } from "next-intl/server";
import { BadgeCheck, Link2 } from "lucide-react";
import { respondToVehicleLinkAction } from "./link-actions";
import type { LinkRequestForOwner } from "@/features/workshop/service/vehicle-links";

type VehicleLinkPanelProps = {
  locale: string;
  pending: LinkRequestForOwner[];
  approved: { id: string; workshopName: string }[];
};

export async function VehicleLinkPanel({
  locale,
  pending,
  approved,
}: VehicleLinkPanelProps) {
  const t = await getTranslations("vehicleLinks");

  if (pending.length === 0 && approved.length === 0) return null;

  return (
    <section className="mt-10">
      <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-foreground">
        {t("title")}
      </h2>
      <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>

      {pending.map((request) => (
        <div
          key={request.id}
          className="mt-4 rounded-xl border border-accent/40 bg-accent/5 p-5"
        >
          <div className="flex items-start gap-3">
            <Link2
              className="mt-0.5 h-5 w-5 shrink-0 text-accent"
              strokeWidth={1.75}
              aria-hidden
            />
            <div className="min-w-0">
              <p className="font-medium text-foreground">
                {t("pendingTitle", { workshop: request.workshopName })}
              </p>
              <p className="mt-1 text-sm text-muted">
                {t("pendingBody")}
                {request.workshopCity ? ` · ${request.workshopCity}` : ""}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <form action={respondToVehicleLinkAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="requestId" value={request.id} />
              <input type="hidden" name="decision" value="approve" />
              <button type="submit" className="btn-primary px-4 py-2.5 text-sm">
                {t("approve")}
              </button>
            </form>
            <form action={respondToVehicleLinkAction}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="requestId" value={request.id} />
              <input type="hidden" name="decision" value="reject" />
              <button
                type="submit"
                className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:border-accent/40"
              >
                {t("reject")}
              </button>
            </form>
          </div>
        </div>
      ))}

      {approved.length > 0 ? (
        <ul className="mt-4 divide-y divide-border dash-card rounded-xl">
          {approved.map((link) => (
            <li
              key={link.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm text-foreground">
                <BadgeCheck
                  className="h-4 w-4 text-emerald-500"
                  strokeWidth={1.75}
                  aria-hidden
                />
                {t("linkedTo", { workshop: link.workshopName })}
              </span>
              <form action={respondToVehicleLinkAction}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="requestId" value={link.id} />
                <input type="hidden" name="decision" value="revoke" />
                <button
                  type="submit"
                  className="rounded border border-border px-3 py-1.5 text-xs font-medium text-muted hover:text-foreground"
                >
                  {t("revoke")}
                </button>
              </form>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
