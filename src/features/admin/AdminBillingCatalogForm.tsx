import type { PlanEntitlements } from "@/features/billing/plans";
import type { WorkshopEntitlements } from "@/features/workshop/plans";
import type { UserPlan } from "@/lib/db/schema/users";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { adminUpdatePlanCatalogAction } from "@/features/admin/actions";

const inputClass =
  "w-full max-w-[7.5rem] rounded-md border border-border bg-background px-2 py-1.5 text-sm text-foreground tabular-nums";

function bytesToGb(bytes: number) {
  return Math.round((bytes / (1024 * 1024 * 1024)) * 1000) / 1000;
}

type Props = {
  locale: string;
  canEdit: boolean;
  labels: {
    save: string;
    b2cTitle: string;
    b2bTitle: string;
    price: string;
    maxVehicles: string;
    maxUsers: string;
    aiMonthly: string;
  };
  b2c: Record<UserPlan, PlanEntitlements>;
  b2b: Record<WorkshopPlan, WorkshopEntitlements>;
};

export function AdminBillingCatalogForm({
  locale,
  canEdit,
  labels,
  b2c,
  b2b,
}: Props) {
  return (
    <form action={adminUpdatePlanCatalogAction} className="space-y-8">
      <input type="hidden" name="locale" value={locale} />

      <section>
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          {labels.b2cTitle}
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Plan</th>
                <th className="px-3 py-2 font-medium">{labels.price}</th>
                <th className="px-3 py-2 font-medium">{labels.maxVehicles}</th>
                <th className="px-3 py-2 font-medium">{labels.aiMonthly}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-background">
              {(Object.keys(b2c) as UserPlan[]).map((plan) => {
                const e = b2c[plan];
                const p = `b2c_${plan}`;
                return (
                  <tr key={plan}>
                    <td className="px-3 py-2.5 font-medium capitalize">{plan}</td>
                    <td className="px-3 py-2.5">
                      <input
                        className={inputClass}
                        name={`${p}_priceEur`}
                        type="number"
                        step="0.01"
                        defaultValue={e.priceEur ?? ""}
                        readOnly={!canEdit}
                      />
                      <input type="hidden" name={`${p}_aiHistory`} value={e.aiHistory ?? ""} />
                      <input type="hidden" name={`${p}_storageGb`} value={bytesToGb(e.storageBytes)} />
                      {e.aiAdvanced ? (
                        <input type="hidden" name={`${p}_aiAdvanced`} value="on" />
                      ) : null}
                      {e.pdfReports ? (
                        <input type="hidden" name={`${p}_pdfReports`} value="on" />
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        className={inputClass}
                        name={`${p}_maxVehicles`}
                        type="number"
                        defaultValue={e.maxVehicles}
                        readOnly={!canEdit}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        className={inputClass}
                        name={`${p}_aiMonthly`}
                        type="number"
                        defaultValue={e.aiMonthly}
                        readOnly={!canEdit}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-foreground">
          {labels.b2bTitle}
        </h2>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface text-xs text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Plan</th>
                <th className="px-3 py-2 font-medium">{labels.price}</th>
                <th className="px-3 py-2 font-medium">{labels.maxUsers}</th>
                <th className="px-3 py-2 font-medium">{labels.aiMonthly}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border bg-background">
              {(Object.keys(b2b) as WorkshopPlan[]).map((plan) => {
                const e = b2b[plan];
                const p = `b2b_${plan}`;
                return (
                  <tr key={plan}>
                    <td className="px-3 py-2.5 font-medium capitalize">{plan}</td>
                    <td className="px-3 py-2.5">
                      <input
                        className={inputClass}
                        name={`${p}_priceEur`}
                        type="number"
                        step="0.01"
                        defaultValue={e.priceEur ?? ""}
                        readOnly={!canEdit}
                      />
                      {e.aiAdvanced ? (
                        <input type="hidden" name={`${p}_aiAdvanced`} value="on" />
                      ) : null}
                      {e.photos ? (
                        <input type="hidden" name={`${p}_photos`} value="on" />
                      ) : null}
                      {e.advancedStats ? (
                        <input type="hidden" name={`${p}_advancedStats`} value="on" />
                      ) : null}
                      {e.multiBranch ? (
                        <input type="hidden" name={`${p}_multiBranch`} value="on" />
                      ) : null}
                      {e.apiAccess ? (
                        <input type="hidden" name={`${p}_apiAccess`} value="on" />
                      ) : null}
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        className={inputClass}
                        name={`${p}_maxUsers`}
                        type="number"
                        defaultValue={e.maxUsers ?? ""}
                        placeholder="∞"
                        readOnly={!canEdit}
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        className={inputClass}
                        name={`${p}_aiMonthly`}
                        type="number"
                        defaultValue={e.aiMonthly}
                        readOnly={!canEdit}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {canEdit ? (
        <button
          type="submit"
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          {labels.save}
        </button>
      ) : null}
    </form>
  );
}
