/** Stub: parts inventory / warehouse. */
export type InventoryItem = {
  id: string;
  workshopId: string;
  sku: string;
  name: string;
  qty: number;
};

export async function listInventory(_workshopId: string): Promise<InventoryItem[]> {
  return [];
}
