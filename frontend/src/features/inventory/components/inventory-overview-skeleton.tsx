import { Card, CardContent } from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

export default function InventoryOverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading inventory"
      className="min-w-0 space-y-6"
    >
      <span className="sr-only">Loading inventory information...</span>

      {/* HEADER */}

      <div
        className="
          flex flex-col gap-4
          sm:flex-row sm:justify-between
        "
      >
        <div className="min-w-0 space-y-3">
          <Skeleton className="h-8 w-40" />

          <Skeleton
            className="
              h-4 w-72 max-w-full
            "
          />

          <Skeleton className="h-3 w-48 max-w-full" />
        </div>

        <Skeleton className="h-9 w-full sm:w-40" />
      </div>

      {/* STATISTICS */}

      <div
        className="
          grid min-w-0 grid-cols-1 gap-3
          min-[380px]:grid-cols-2
          lg:grid-cols-3
          2xl:grid-cols-6
        "
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <Card key={index} className="min-w-0 py-0">
            <CardContent className="space-y-4 p-4">
              <div
                className="
                    flex items-center
                    justify-between gap-2
                  "
              >
                <Skeleton className="h-4 w-24 max-w-full" />

                <Skeleton className="size-9 shrink-0 rounded-xl" />
              </div>

              <Skeleton className="h-8 w-20" />

              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* CHARTS */}

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Card key={index} className="min-w-0">
            <CardContent className="space-y-6">
              <Skeleton className="h-5 w-48 max-w-full" />

              <Skeleton className="h-4 w-32" />

              <Skeleton className="h-36 w-full rounded-xl" />

              <div className="space-y-4">
                <Skeleton className="h-5 w-full" />

                <Skeleton className="h-5 w-full" />

                <Skeleton className="h-5 w-full" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* INVENTORY RECORDS */}

      <Card className="min-w-0">
        <CardContent className="space-y-4">
          <Skeleton className="h-5 w-40" />

          <Skeleton className="h-10 w-full" />

          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 w-full" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
