import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardOverviewSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading business overview"
      aria-busy="true"
      className="min-w-0 space-y-6"
    >
      <span className="sr-only">Loading business overview...</span>

      {/* HEADER */}

      <div className="space-y-3">
        <Skeleton className="h-3 w-36" />

        <Skeleton
          className="
                        h-9 w-full max-w-80
                        sm:h-11
                    "
        />

        <Skeleton className="h-4 w-full max-w-xl" />

        <Skeleton className="h-4 w-44" />
      </div>

      {/* STATISTICS */}

      <div
        className="
                    grid min-w-0 grid-cols-1
                    gap-4 sm:grid-cols-2
                    xl:grid-cols-4
                "
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <Card
            key={index}
            className="
                            min-w-0 gap-0
                            rounded-2xl p-4 sm:p-5
                        "
          >
            <div className="flex items-center justify-between gap-3">
              <Skeleton className="h-4 w-28" />

              <Skeleton className="size-11 shrink-0 rounded-xl" />
            </div>

            <Skeleton className="mt-4 h-10 w-24" />

            <Skeleton className="mt-4 h-3 w-full max-w-40" />
          </Card>
        ))}
      </div>

      {/* CHARTS */}

      <div
        className="
                    grid min-w-0 grid-cols-1
                    gap-4 xl:grid-cols-2
                "
      >
        {Array.from({ length: 2 }).map((_, index) => (
          <Card
            key={index}
            className="
                            min-w-0 gap-0
                            rounded-2xl p-4 sm:p-6
                        "
          >
            <Skeleton className="h-5 w-40" />

            <Skeleton className="mt-2 h-3 w-full max-w-64" />

            {index === 0 ? (
              <Skeleton
                className="
                                    mx-auto mt-8
                                    aspect-square w-full
                                    max-w-52 rounded-full
                                "
              />
            ) : (
              <div
                className="
                                    mt-8 flex h-52
                                    items-end justify-around
                                    gap-4
                                "
              >
                {[65, 90, 50, 75].map((height, i) => (
                  <Skeleton
                    key={i}
                    className="w-full max-w-12 rounded-t-lg"
                    style={{
                      height: `${height}%`,
                    }}
                  />
                ))}
              </div>
            )}

            <div className="mt-8 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3"
                >
                  <Skeleton className="h-4 w-28" />

                  <Skeleton className="h-4 w-12" />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* INVENTORY ALERTS */}

      <Card className="min-w-0 gap-0 rounded-2xl p-4 sm:p-6">
        <Skeleton className="h-5 w-36" />

        <Skeleton className="mt-2 h-3 w-full max-w-60" />

        <div className="mt-5 divide-y">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex min-w-0 items-center gap-3 py-4">
              <Skeleton className="size-10 shrink-0 rounded-xl" />

              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-full max-w-48" />

                <Skeleton className="h-3 w-24" />
              </div>

              <Skeleton className="h-4 w-16 shrink-0" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
