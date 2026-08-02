/** Stub: workshop invoices / fiscalization. */
export type WorkshopInvoice = {
  id: string;
  workshopId: string;
  number: string;
  total: string;
};

export async function listInvoices(_workshopId: string): Promise<WorkshopInvoice[]> {
  return [];
}
