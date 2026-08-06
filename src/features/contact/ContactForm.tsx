"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import {
  submitContactAction,
  type ContactActionState,
} from "@/features/contact/actions";
import { CONTACT_TOPICS } from "@/features/contact/topics";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";

const initialState: ContactActionState = { ok: false };

const fieldClass =
  "auth-field w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none";

export function ContactForm() {
  const t = useTranslations("legal.contact.form");
  const [state, action, pending] = useActionState(
    submitContactAction,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const wasOk = useRef(false);

  useEffect(() => {
    if (state.ok && !wasOk.current) {
      formRef.current?.reset();
      wasOk.current = true;
    }
    if (!state.ok) wasOk.current = false;
  }, [state]);

  return (
    <form
      ref={formRef}
      action={action}
      className="relative mt-8 flex flex-col gap-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-name" className="text-sm font-medium text-foreground">
            {t("name")}
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={120}
            className={fieldClass}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-email" className="text-sm font-medium text-foreground">
            {t("email")}
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            className={fieldClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-topic" className="text-sm font-medium text-foreground">
          {t("topic")}
        </label>
        <select
          id="contact-topic"
          name="topic"
          required
          defaultValue=""
          className={fieldClass}
        >
          <option value="" disabled>
            {t("topicPlaceholder")}
          </option>
          {CONTACT_TOPICS.map((topic) => (
            <option key={topic} value={topic}>
              {t(`topics.${topic}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="contact-message" className="text-sm font-medium text-foreground">
          {t("message")}
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          minLength={10}
          maxLength={5000}
          placeholder={t("messagePlaceholder")}
          className={`${fieldClass} resize-y min-h-[8rem]`}
        />
      </div>

      {/* Honeypot — leave empty */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="contact-company">{t("company")}</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {state.ok ? (
        <p
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
          role="status"
        >
          {t("success")}
        </p>
      ) : null}

      {state.error ? (
        <p
          className="auth-alert rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
          role="alert"
        >
          {t(`errors.${state.error}`)}
        </p>
      ) : null}

      <AuthSubmitButton
        pending={pending}
        pendingLabel={t("sending")}
        label={t("submit")}
        className="mt-1 w-full sm:w-auto"
      />
    </form>
  );
}
