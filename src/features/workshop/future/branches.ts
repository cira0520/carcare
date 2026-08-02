/** Stub: multi-branch workshops (Business+). */
export type WorkshopBranch = {
  id: string;
  workshopId: string;
  name: string;
  address?: string;
};

export async function listBranches(_workshopId: string): Promise<WorkshopBranch[]> {
  return [];
}
