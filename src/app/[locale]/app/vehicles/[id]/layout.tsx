import { VehicleSubNav } from "@/components/ui/VehicleSubNav";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export default async function VehicleIdLayout({
  children,
  params,
}: LayoutProps) {
  const { id } = await params;
  return (
    <div className="pb-16 md:pb-0">
      {children}
      <VehicleSubNav vehicleId={id} />
    </div>
  );
}
