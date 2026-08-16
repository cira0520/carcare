import { PageSkeleton, ScoreCardSkeleton } from "@/components/ui/Skeleton";

export default function VehicleLoading() {
  return (
    <div className="space-y-8" role="status" aria-busy="true">
      <PageSkeleton rows={2} />
      <div className="grid gap-4 md:grid-cols-2">
        <ScoreCardSkeleton />
        <ScoreCardSkeleton />
      </div>
    </div>
  );
}
