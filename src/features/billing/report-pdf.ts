import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { assertCanExportPdf } from "@/features/billing/entitlements";
import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";
import { listFaultsForVehicle } from "@/features/faults/service";
import { getVehicleHealthScore } from "@/features/health/service";
import {
  observeServiceIntervalKm,
  predictNextService,
} from "@/features/maintenance/prediction";
import { getVehicleCostAnalytics } from "@/features/analytics/vehicle-cost";

export async function buildVehicleReportPdf(
  userId: string,
  vehicleId: string,
): Promise<{ bytes: Uint8Array; fileName: string }> {
  await assertCanExportPdf(userId);

  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const [services, faults, health, costs] = await Promise.all([
    listServicesForVehicle(userId, vehicleId),
    listFaultsForVehicle(userId, vehicleId, { activeOnly: true }),
    getVehicleHealthScore(userId, vehicleId, "en"),
    getVehicleCostAnalytics(userId, vehicleId, "EUR", "en"),
  ]);

  const last = services[0] ?? null;
  const prediction = predictNextService({
    currentKm: vehicle.currentKm,
    lastServiceAt: last?.servedAt ?? null,
    lastServiceKm: last?.odometerKm ?? null,
    observedIntervalKm: observeServiceIntervalKm(services),
  });

  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page = doc.addPage([595, 842]);
  let y = page.getSize().height - 50;

  const ensureSpace = (need = 40) => {
    if (y < need) {
      page = doc.addPage([595, 842]);
      y = page.getSize().height - 50;
    }
  };

  const draw = (text: string, opts?: { bold?: boolean; size?: number }) => {
    ensureSpace();
    const size = opts?.size ?? 11;
    const f = opts?.bold ? fontBold : font;
    page.drawText(text.slice(0, 110), {
      x: 50,
      y,
      size,
      font: f,
      color: rgb(0.1, 0.1, 0.12),
    });
    y -= size + 6;
  };

  draw("CarCare Digital — Vehicle Intelligence Report", {
    bold: true,
    size: 16,
  });
  y -= 6;
  draw(`${vehicle.make} ${vehicle.model} (${vehicle.year})`, {
    bold: true,
    size: 14,
  });
  draw(`Engine: ${vehicle.engine || "—"}`);
  draw(`Fuel: ${vehicle.fuel} · Transmission: ${vehicle.transmission}`);
  draw(`Mileage: ${vehicle.currentKm.toLocaleString("en-US")} km`);
  if (vehicle.vin) draw(`VIN: ${vehicle.vin}`);
  y -= 8;

  draw("Vehicle Health Score", { bold: true, size: 12 });
  draw(
    health?.total != null
      ? `${health.total}/100 (${health.status}) — ${health.summary}`
      : "Insufficient data for a reliable score.",
    { size: 10 },
  );
  y -= 6;

  draw("Estimated next service", { bold: true, size: 12 });
  draw(
    prediction.estimatedDueKm != null
      ? `~${prediction.estimatedDueKm.toLocaleString("en-US")} km / ${prediction.estimatedDueDate ?? "—"} (${prediction.confidence} confidence)`
      : prediction.reason,
    { size: 10 },
  );
  draw(prediction.reason, { size: 8 });
  y -= 6;

  if (costs) {
    draw("Ownership cost (available records)", { bold: true, size: 12 });
    draw(
      `Total €${costs.totalCost.toFixed(0)} · Service €${costs.serviceCost.toFixed(0)} · Fuel €${costs.fuelCost.toFixed(0)} · Other €${costs.expenseCost.toFixed(0)}`,
      { size: 10 },
    );
    draw(costs.note, { size: 8 });
    y -= 6;
  }

  draw("Active diagnostic issues", { bold: true, size: 12 });
  if (faults.length === 0) {
    draw("None logged as active.", { size: 10 });
  } else {
    for (const f of faults.slice(0, 10)) {
      ensureSpace();
      draw(
        `${f.code ? f.code + " · " : ""}${f.title}${f.severity ? ` (${f.severity})` : ""}`,
        { size: 10 },
      );
    }
    draw(
      "Possible causes are not confirmed diagnoses — inspect professionally when unsure.",
      { size: 8 },
    );
  }
  y -= 8;

  draw("Recent service history", { bold: true, size: 12 });
  y -= 2;
  const recent = services.slice(0, 20);
  if (recent.length === 0) {
    draw("No service records.");
  } else {
    for (const s of recent) {
      ensureSpace();
      draw(
        `${s.servedAt} · ${s.type} · ${s.odometerKm ?? "?"} km · ${s.title}`,
        { size: 10 },
      );
    }
  }

  y -= 16;
  ensureSpace(50);
  draw(
    "Informational report based on user/workshop records in CarCare Digital. Not a substitute for professional diagnostics.",
    { size: 8 },
  );
  draw(`Generated ${new Date().toISOString().slice(0, 10)} · carcaredigital.com`, {
    size: 8,
  });

  const bytes = await doc.save();
  const fileName = `${vehicle.make}-${vehicle.model}-report.pdf`.replace(
    /\s+/g,
    "_",
  );
  return { bytes, fileName };
}
