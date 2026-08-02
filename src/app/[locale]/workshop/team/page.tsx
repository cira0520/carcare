import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { resolveWorkshopContext } from "@/features/workshop/resolve";
import { listMembers } from "@/features/workshop/service/team";
import { WorkshopForm } from "@/features/workshop/WorkshopForm";
import { inviteMemberAction } from "@/features/workshop/actions";
import { roleHasPermission } from "@/features/workshop/rbac";
import { WORKSHOP_ROLES } from "@/lib/db/schema/workshop";
import { resolveWorkshopPlanEntitlements } from "@/features/billing/plan-catalog";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export default async function TeamPage({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getSessionUser();
  if (!user) redirect(`/${locale}/login`);
  const access = await resolveWorkshopContext(user.id, locale);
  const t = await getTranslations("workshop");
  const members = await listMembers(access.workshop.id);
  const canWrite = roleHasPermission(access.role, "team.write");
  const entitlements = await resolveWorkshopPlanEntitlements(
    access.workshop.plan,
  );

  return (
    <div>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-foreground">
        {t("team.title")}
      </h1>
      <p className="mt-2 text-muted">
        {t("team.subtitle", {
          used: members.length,
          max: entitlements.maxUsers ?? "∞",
        })}
      </p>

      {canWrite ? (
        <WorkshopForm
          action={inviteMemberAction}
          className="mt-8 flex max-w-xl flex-wrap gap-3"
        >
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="workshopId" value={access.workshop.id} />
          <input
            name="email"
            type="email"
            required
            placeholder={t("team.email")}
            className="min-w-[200px] flex-1 rounded border border-border bg-background px-3 py-2 text-sm"
          />
          <select
            name="role"
            defaultValue="mechanic"
            className="rounded border border-border bg-background px-3 py-2 text-sm"
          >
            {WORKSHOP_ROLES.filter((r) => r !== "owner").map((role) => (
              <option key={role} value={role}>
                {t(`roles.${role}`)}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white"
          >
            {t("team.invite")}
          </button>
        </WorkshopForm>
      ) : null}

      <ul className="mt-10 divide-y divide-border">
        {members.map((m) => (
          <li key={m.id} className="flex items-center justify-between py-3">
            <div>
              <p className="font-medium text-foreground">
                {m.name || m.email}
              </p>
              <p className="text-sm text-muted">{m.email}</p>
            </div>
            <span className="text-xs font-medium uppercase text-muted">
              {t(`roles.${m.role}` as "roles.mechanic")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
