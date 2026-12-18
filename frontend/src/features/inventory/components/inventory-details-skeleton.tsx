import { Skeleton } from "@/components/ui/skeleton";

import { Card, CardContent, CardHeader } from "@/components/ui/card";

export default function InventoryDetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading inventory details"
      className="min-w-0 space-y-6 sm:space-y-8"
    >
      {/* BACK BUTTON */}

      <Skeleton className="h-9 w-36" />

      {/* PRODUCT HEADER */}

      <Card className="min-w-0">
        <CardContent className="flex min-w-0 gap-4">
          <Skeleton className="size-20 shrink-0 rounded-xl sm:size-24" />

          <div className="min-w-0 flex-1 space-y-3">
            <Skeleton className="h-7 w-full max-w-80" />

            <Skeleton className="h-4 w-full max-w-48" />

            <Skeleton className="h-4 w-full max-w-40" />

            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-24" />

              <Skeleton className="h-6 w-20" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* STOCK STATISTICS */}

      <div
        className="
          grid min-w-0 grid-cols-1 gap-3
          min-[380px]:grid-cols-2
          xl:grid-cols-4
        "
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-24" />

              <Skeleton className="h-9 w-16" />

              <Skeleton className="h-3 w-full max-w-32" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* INVENTORY INFORMATION */}

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />

          <Skeleton className="h-4 w-full max-w-64" />
        </CardHeader>

        <CardContent
          className="
            grid grid-cols-1 gap-5
            sm:grid-cols-2
            xl:grid-cols-3
          "
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-24" />

              <Skeleton className="h-5 w-full max-w-36" />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* MOVEMENT HISTORY */}

      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>

        <CardContent className="space-y-4">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20 w-full rounded-lg" />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
