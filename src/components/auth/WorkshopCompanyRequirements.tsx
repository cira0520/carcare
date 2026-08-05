"use client";

import { useTranslations } from "next-intl";

const REQUIRED_FIELDS = [
  "Name",
  "TaxId",
  "CompanyNumber",
  "Address",
  "City",
  "Country",
  "Phone",
  "Email",
  "Contact",
] as const;

type WorkshopCompanyRequirementsProps = {
  variant: "register" | "onboarding";
};

export function WorkshopCompanyRequirements({
  variant,
}: WorkshopCompanyRequirementsProps) {
  const tAuth = useTranslations("auth");
  const tWorkshop = useTranslations("workshop");

  const intro =
    variant === "register"
      ? tAuth("workshopAccountHint")
      : tWorkshop("onboarding.requirementsIntro");
  const title =
    variant === "register"
      ? tAuth("workshopRequiredFieldsTitle")
      : tWorkshop("onboarding.requirementsTitle");
  const fieldPrefix =
    variant === "register" ? "workshopRequiredField" : "onboarding.requiredField";
  const t = variant === "register" ? tAuth : tWorkshop;

  return (
    <div className="rounded-xl border border-border/70 bg-surface/60 px-3.5 py-3 text-xs leading-relaxed text-muted">
      <p>{intro}</p>
      <p className="mt-2 font-semibold text-foreground">{title}</p>
      <ul className="mt-1.5 list-inside list-disc space-y-0.5">
        {REQUIRED_FIELDS.map((field) => (
          <li key={field}>{t(`${fieldPrefix}${field}`)}</li>
        ))}
      </ul>
    </div>
  );
}
