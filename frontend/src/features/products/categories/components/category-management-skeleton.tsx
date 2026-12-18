import { Skeleton } from "@/components/ui/skeleton";

// ================================
// CATEGORY MANAGEMENT SKELETON
// ================================

export default function CategoryManagementSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading categories"
      className="w-full min-w-0 space-y-5"
    >
      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="
              flex min-w-0 items-center gap-3
              rounded-xl border p-4
              sm:flex-col sm:items-start
            "
          >
            <Skeleton className="size-10 shrink-0 rounded-xl" />

            <div className="min-w-0 space-y-2">
              <Skeleton className="h-3 w-24 max-w-full" />

              <Skeleton className="h-7 w-12" />
            </div>
          </div>
        ))}
      </div>

      {/* TOOLBAR */}

      <div className="flex flex-col gap-3 lg:flex-row">
        <Skeleton className="h-9 min-w-0 flex-1" />

        <Skeleton className="h-9 w-full lg:w-36" />

        <Skeleton className="h-9 w-full lg:w-32" />
      </div>

      {/* CATEGORY CARDS */}

      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="
              flex min-w-0 items-start gap-3
              rounded-xl border p-4
            "
          >
            <Skeleton className="size-10 shrink-0 rounded-xl" />

            <div className="min-w-0 flex-1 space-y-3">
              <Skeleton className="h-4 w-32 max-w-full" />

              <Skeleton className="h-3 w-24 max-w-full" />

              <Skeleton className="h-3 w-full" />

              <Skeleton className="h-5 w-20 rounded-full" />
            </div>

            <Skeleton className="size-8 shrink-0 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
