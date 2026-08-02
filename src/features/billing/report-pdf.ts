import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { assertCanExportPdf } from "@/features/billing/entitlements";
import { getVehicleForUser } from "@/features/vehicles/service";
import { listServicesForVehicle } from "@/features/service-book/service";

export async function buildVehicleReportPdf(
  userId: string,
  vehicleId: string,
): Promise<{ bytes: Uint8Array; fileName: string }> {
  await assertCanExportPdf(userId);

  const vehicle = await getVehicleForUser(userId, vehicleId);
  if (!vehicle) throw new Error("VEHICLE_NOT_FOUND");

  const services = await listServicesForVehicle(userId, vehicleId);

  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]); // A4
  const { height } = page.getSize();
  let y = height - 50;

  const draw = (text: string, opts?: { bold?: boolean; size?: number }) => {
    const size = opts?.size ?? 11;
    const f = opts?.bold ? fontBold : font;
    page.drawText(text.slice(0, 100), {
      x: 50,
      y,
      size,
      font: f,
      color: rgb(0.1, 0.1, 0.12),
    });
    y -= size + 6;
  };

  draw("CarCare Digital — Vehicle Report", { bold: true, size: 16 });
  y -= 8;
  draw(`${vehicle.make} ${vehicle.model} (${vehicle.year})`, {
    bold: true,
    size: 14,
  });
  draw(`Engine: ${vehicle.engine || "—"}`);
  draw(`Fuel: ${vehicle.fuel} · Transmission: ${vehicle.transmission}`);
  draw(`Mileage: ${vehicle.currentKm.toLocaleString("en-US")} km`);
  if (vehicle.vin) draw(`VIN: ${vehicle.vin}`);
  y -= 10;
  draw("Recent service history", { bold: true, size: 12 });
  y -= 4;

  const recent = services.slice(0, 15);
  if (recent.length === 0) {
    draw("No service records.");
  } else {
    for (const s of recent) {
      if (y < 60) break;
      draw(
        `${s.servedAt} · ${s.type} · ${s.odometerKm ?? "?"} km · ${s.title}`,
        { size: 10 },
      );
    }
  }

  y -= 20;
  if (y > 40) {
    draw(
      "Informational report — not a substitute for professional diagnostics.",
      { size: 8 },
    );
  }

  const bytes = await doc.save();
  const fileName = `${vehicle.make}-${vehicle.model}-report.pdf`.replace(
    /\s+/g,
    "_",
  );
  return { bytes, fileName };
}
