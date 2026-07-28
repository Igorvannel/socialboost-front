import { Skeleton } from "@/components/ui/skeleton";

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-brand-gray-light/70 bg-white p-5">
      <Skeleton className="mb-3 h-4 w-2/3" />
      <Skeleton className="mb-2 h-3 w-1/2" />
      <Skeleton className="h-8 w-full" />
    </div>
  );
}

export function RowSkeleton() {
  return (
    <div className="flex items-center gap-4 border-b border-brand-gray-light/60 px-4 py-4">
      <Skeleton className="h-9 w-9 shrink-0 rounded-lg" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="ml-auto h-4 w-16" />
    </div>
  );
}

export function GridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
