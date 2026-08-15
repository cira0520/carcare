import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { getVehicleForUser } from "@/features/vehicles/service";
import { PageHeader } from "@/components/ui/PageHeader";
import {
  initiateTransferAction,
  acceptTransferAction,
  cancelTransferAction,
} from "@/features/truth-engine/actions";
import { listPendingTransfersForVehicle } from "@/features/truth-engine/transfer-queries";
import { passportPublicUrl } from "@/features/passport/token";
import type { PassportTransfer } from "@/lib/db/schema";

type PageProps = {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ token?: string }>;
};

export default async function VehicleTransferPage({
  params,
  searchParams,
}: PageProps) {
  const { locale, id } = await params;
  const { token: acceptToken } = await searchParams;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);

  const vehicle = await getVehicleForUser(user.id, id);
  const t = await getTranslations("truthEngine");
  const pending: PassportTransfer[] = vehicle
    ? await listPendingTransfersForVehicle(user.id, id)
    : [];

  return (
    <div>
      <Link
        href={`/app/vehicles/${id}/truth`}
        className="text-sm font-medium text-muted hover:text-foreground"
      >
        ← {t("back")}
      </Link>

      <div className="mt-4">
        <PageHeader
          title={t("transfer.title")}
          subtitle={t("transfer.subtitle")}
        />
      </div>

      <div className="mt-6 max-w-xl space-y-6">
        <div className="dash-card rounded-xl p-5 text-sm text-muted">
          <p>{t("transfer.privacy")}</p>
          <ul className="mt-3 list-disc space-y-1 pl-5">
            <li>{t("transfer.includes")}</li>
            <li>{t("transfer.excludes")}</li>
          </ul>
        </div>

        {vehicle ? (
          <>
            <form
              action={initiateTransferAction}
              className="dash-card rounded-xl p-5"
            >
              <input type="hidden" name="vehicleId" value={id} />
              <input type="hidden" name="locale" value={locale} />
              <p className="text-sm text-foreground">
                {vehicle.make} {vehicle.model} · {vehicle.year}
              </p>
              <button type="submit" className="btn-primary mt-4 !py-2.5">
                {t("transfer.generate")}
              </button>
              <p className="mt-2 text-xs text-muted">{t("transfer.expires")}</p>
              {vehicle.passportEnabled && vehicle.passportToken ? (
                <p className="mt-3 text-xs text-muted">
                  {t("sharePassport")}:{" "}
                  {passportPublicUrl(vehicle.passportToken, locale)}
                </p>
              ) : null}
            </form>

            {pending.map((tr: PassportTransfer) => (
              <div key={tr.id} className="dash-card rounded-xl p-5 text-sm">
                <p className="font-semibold text-foreground">
                  {t("transfer.tokenLabel")}
                </p>
                <code className="mt-2 block break-all rounded bg-muted/40 p-2 text-xs">
                  {tr.transferToken}
                </code>
                <p className="mt-2 text-xs text-muted">
                  expires {tr.expiresAt.toISOString()}
                </p>
                <form action={cancelTransferAction} className="mt-3">
                  <input type="hidden" name="transferId" value={tr.id} />
                  <input type="hidden" name="vehicleId" value={id} />
                  <input type="hidden" name="locale" value={locale} />
                  <button
                    type="submit"
                    className="rounded-lg border border-border px-3 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                </form>
              </div>
            ))}
          </>
        ) : (
          <p className="text-sm text-muted">{t("transfer.notOwner")}</p>
        )}

        <form action={acceptTransferAction} className="dash-card rounded-xl p-5">
          <h3 className="font-semibold text-foreground">
            {t("transfer.acceptTitle")}
          </h3>
          <input type="hidden" name="locale" value={locale} />
          <label className="mt-3 block text-sm text-muted">
            {t("transfer.tokenLabel")}
            <input
              name="token"
              defaultValue={acceptToken || ""}
              className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-foreground"
              required
            />
          </label>
          <button type="submit" className="btn-primary mt-4 !py-2.5">
            {t("transfer.accept")}
          </button>
        </form>
      </div>
    </div>
  );
}
