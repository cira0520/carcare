"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

type VehicleOption = {
  id: string;
  make: string;
  model: string;
  year: number;
};

type VehiclePickerProps = {
  vehicles: VehicleOption[];
  selectedId: string;
  locale: string;
};

export function VehiclePicker({
  vehicles,
  selectedId,
  locale,
}: VehiclePickerProps) {
  const t = useTranslations("advisor");
  const router = useRouter();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="assistant-vehicle" className="text-sm font-medium text-foreground">
        {t("selectVehicle")}
      </label>
      <select
        id="assistant-vehicle"
        value={selectedId}
        onChange={(e) => {
          const id = e.target.value;
          router.push(`/${locale}/app/assistant?vehicle=${id}`);
        }}
        className="max-w-md rounded border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-accent"
      >
        {vehicles.map((v) => (
          <option key={v.id} value={v.id}>
            {v.make} {v.model} ({v.year})
          </option>
        ))}
      </select>
    </div>
  );
}
