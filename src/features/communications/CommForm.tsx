"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import {
  sendMessageAction,
  saveTemplateAction,
  saveCommSettingsAction,
  type CommActionState,
} from "./actions";

const initial: CommActionState = { ok: false };

type Props = {
  action:
    | typeof sendMessageAction
    | typeof saveTemplateAction
    | typeof saveCommSettingsAction;
  children: React.ReactNode;
  className?: string;
};

export function CommForm({ action, children, className }: Props) {
  const t = useTranslations("communications");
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
