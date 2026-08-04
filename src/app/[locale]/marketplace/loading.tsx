import { PageSkeleton } from "@/components/ui/Skeleton";

export default function MarketplaceLoading() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <PageSkeleton rows={6} />
    </div>
  );
}
