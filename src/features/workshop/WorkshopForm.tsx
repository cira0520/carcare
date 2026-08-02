"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  onboardWorkshopAction,
  createCustomerAction,
  updateCustomerAction,
  createVehicleAction,
  updateVehicleAction,
  createWorkOrderAction,
  createRecordAction,
  inviteMemberAction,
  updateWorkshopSettingsAction,
  createReviewAction,
  type WorkshopActionState,
} from "./actions";

const initial: WorkshopActionState = { ok: false };

type Props = {
  action:
    | typeof onboardWorkshopAction
    | typeof createCustomerAction
    | typeof updateCustomerAction
    | typeof createVehicleAction
    | typeof updateVehicleAction
    | typeof createWorkOrderAction
    | typeof createRecordAction
    | typeof inviteMemberAction
    | typeof updateWorkshopSettingsAction
    | typeof createReviewAction;
  children: React.ReactNode;
  className?: string;
};

export function WorkshopForm({ action, children, className }: Props) {
  const t = useTranslations("workshop");
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className={className}>
      {children}
      {state.error ? (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {t(`errors.${state.error}` as "errors.server")}
        </p>
      ) : null}
      {pending ? (
        <p className="mt-2 text-xs text-muted">{t("saving")}</p>
      ) : null}
    </form>
  );
}
