import { AdminPanelShell } from "@/features/admin/shell";

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function AdminPanelLayout({ children, params }: Props) {
  const { locale } = await params;
  return <AdminPanelShell locale={locale}>{children}</AdminPanelShell>;
}
