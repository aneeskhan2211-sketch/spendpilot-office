import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const KPI_IDS = ["kpi-a", "kpi-b", "kpi-c", "kpi-d"];
const CARD_IDS = ["c-a", "c-b", "c-c", "c-d"];

interface LoadingSkeletonProps {
  variant?: "kpi" | "table" | "page" | "card";
  rows?: number;
  className?: string;
}

export function LoadingSkeleton({
  variant = "page",
  rows = 5,
  className,
}: LoadingSkeletonProps) {
  const rowIds = Array.from({ length: rows }, (_, i) => `row-${i}`);

  if (variant === "kpi") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4",
          className,
        )}
      >
        {KPI_IDS.map((id) => (
          <div
            key={id}
            className="bg-card rounded-lg border border-border p-5 space-y-3"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "table") {
    return (
      <div
        className={cn(
          "rounded-lg border border-border overflow-hidden",
          className,
        )}
      >
        <div className="bg-muted/30 p-4">
          <Skeleton className="h-3 w-48" />
        </div>
        {rowIds.map((id) => (
          <div
            key={id}
            className="flex items-center gap-4 px-4 py-3 border-t border-border"
          >
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32 flex-1" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "card") {
    return (
      <div
        className={cn(
          "bg-card rounded-lg border border-border p-5 space-y-3",
          className,
        )}
      >
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-32 w-full rounded" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    );
  }

  // page
  return (
    <div className={cn("space-y-6 p-6", className)}>
      <div className="flex items-center justify-between">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-9 w-32 rounded-md" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {CARD_IDS.map((id) => (
          <div key={id} className="bg-card rounded-lg border p-5 space-y-3">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-7 w-28" />
          </div>
        ))}
      </div>
      <div className="rounded-lg border border-border">
        {rowIds.map((id) => (
          <div
            key={id}
            className="flex gap-4 px-4 py-3 border-b border-border last:border-0"
          >
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  );
}
