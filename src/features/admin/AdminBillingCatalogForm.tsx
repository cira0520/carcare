import type { PlanEntitlements } from "@/features/billing/plans";
import type { WorkshopEntitlements } from "@/features/workshop/plans";
import type { UserPlan } from "@/lib/db/schema/users";
import type { WorkshopPlan } from "@/lib/db/schema/workshop";
import { adminUpdatePlanCatalogAction } from "@/features/admin/actions";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
const labelClass = "mb-1 block text-xs text-muted";

function Field({
  label,
  name,
  defaultValue,
  type = "number",
  step,
  placeholder,
  readOnly,
}: {
  label: string;
  name: string;
  defaultValue: string | number;
  type?: string;
  step?: string;
  placeholder?: string;
  readOnly?: boolean;
}) {
  return (
    <label className="block min-w-[7rem] flex-1">
      <span className={labelClass}>{label}</span>
      <input
        className={inputClass}
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue}
        placeholder={placeholder}
        readOnly={readOnly}
      />
    </label>
  );
}

function Check({
  label,
  name,
  defaultChecked,
  disabled,
}: {
  label: string;
  name: string;
  defaultChecked: boolean;
  disabled?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-foreground">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        disabled={disabled}
        className="rounded border-border"
      />
      {label}
    </label>
  );
}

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
    aiHistory: string;
    storageGb: string;
    aiAdvanced: string;
    pdfReports: string;
    photos: string;
    advancedStats: string;
    multiBranch: string;
    apiAccess: string;
    unlimitedHint: string;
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
        <h2 className="mb-4 text-sm font-semibold text-foreground">
          {labels.b2cTitle}
        </h2>
        <div className="space-y-4">
          {(Object.keys(b2c) as UserPlan[]).map((plan) => {
            const e = b2c[plan];
            const p = `b2c_${plan}`;
            return (
              <div
                key={plan}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <h3 className="mb-3 text-sm font-semibold capitalize">{plan}</h3>
                <div className="flex flex-wrap gap-3">
                  <Field
                    label={labels.price}
                    name={`${p}_priceEur`}
                    defaultValue={e.priceEur ?? ""}
                    step="0.01"
                    placeholder="0"
                    readOnly={!canEdit}
                  />
                  <Field
                    label={labels.maxVehicles}
                    name={`${p}_maxVehicles`}
                    defaultValue={e.maxVehicles}
                    readOnly={!canEdit}
                  />
                  <Field
                    label={labels.aiMonthly}
                    name={`${p}_aiMonthly`}
                    defaultValue={e.aiMonthly}
                    readOnly={!canEdit}
                  />
                  <Field
                    label={labels.aiHistory}
                    name={`${p}_aiHistory`}
                    defaultValue={e.aiHistory ?? ""}
                    placeholder={labels.unlimitedHint}
                    readOnly={!canEdit}
                  />
                  <Field
                    label={labels.storageGb}
                    name={`${p}_storageGb`}
                    defaultValue={bytesToGb(e.storageBytes)}
                    step="0.1"
                    readOnly={!canEdit}
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-4">
                  <Check
                    label={labels.aiAdvanced}
                    name={`${p}_aiAdvanced`}
                    defaultChecked={e.aiAdvanced}
                    disabled={!canEdit}
                  />
                  <Check
                    label={labels.pdfReports}
                    name={`${p}_pdfReports`}
                    defaultChecked={e.pdfReports}
                    disabled={!canEdit}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold text-foreground">
          {labels.b2bTitle}
        </h2>
        <div className="space-y-4">
          {(Object.keys(b2b) as WorkshopPlan[]).map((plan) => {
            const e = b2b[plan];
            const p = `b2b_${plan}`;
            return (
              <div
                key={plan}
                className="rounded-xl border border-border bg-surface p-4"
              >
                <h3 className="mb-3 text-sm font-semibold capitalize">
                  B2B {plan}
                </h3>
                <div className="flex flex-wrap gap-3">
                  <Field
                    label={labels.price}
                    name={`${p}_priceEur`}
                    defaultValue={e.priceEur ?? ""}
                    step="0.01"
                    placeholder={labels.unlimitedHint}
                    readOnly={!canEdit}
                  />
                  <Field
                    label={labels.maxUsers}
                    name={`${p}_maxUsers`}
                    defaultValue={e.maxUsers ?? ""}
                    placeholder={labels.unlimitedHint}
                    readOnly={!canEdit}
                  />
                  <Field
                    label={labels.aiMonthly}
                    name={`${p}_aiMonthly`}
                    defaultValue={e.aiMonthly}
                    readOnly={!canEdit}
                  />
                </div>
                <div className="mt-3 flex flex-wrap gap-4">
                  <Check
                    label={labels.aiAdvanced}
                    name={`${p}_aiAdvanced`}
                    defaultChecked={e.aiAdvanced}
                    disabled={!canEdit}
                  />
                  <Check
                    label={labels.photos}
                    name={`${p}_photos`}
                    defaultChecked={e.photos}
                    disabled={!canEdit}
                  />
                  <Check
                    label={labels.advancedStats}
                    name={`${p}_advancedStats`}
                    defaultChecked={e.advancedStats}
                    disabled={!canEdit}
                  />
                  <Check
                    label={labels.multiBranch}
                    name={`${p}_multiBranch`}
                    defaultChecked={e.multiBranch}
                    disabled={!canEdit}
                  />
                  <Check
                    label={labels.apiAccess}
                    name={`${p}_apiAccess`}
                    defaultChecked={e.apiAccess}
                    disabled={!canEdit}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {canEdit ? (
        <button
          type="submit"
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          {labels.save}
        </button>
      ) : null}
    </form>
  );
}
