import { Suspense, type ReactNode } from "react";

import { requireSession } from "@/lib/server/auth";

import { AuthProvider } from "@/features/auth/context/auth-context";

import DashboardShell from "@/components/layout/dashboard/dashboard-shell";

import UserMenu from "@/components/layout/user-menu";

import { Skeleton } from "@/components/ui/skeleton";

// ================================
// LOADING STATE
// ================================

function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading workspace"
      className="
                flex min-h-dvh
                w-full min-w-0
                bg-background
            "
    >
      {/* DESKTOP SIDEBAR SKELETON */}

      <aside
        aria-hidden="true"
        className="
                    hidden h-dvh w-[260px]
                    shrink-0 flex-col
                    border-r border-sidebar-border
                    bg-sidebar
                    lg:flex
                "
      >
        {/* BRAND */}

        <div
          className="
                        flex h-16 shrink-0
                        items-center gap-3
                        border-b border-sidebar-border
                        px-5
                    "
        >
          <Skeleton className="size-10 rounded-xl" />

          <Skeleton className="h-5 w-32" />
        </div>

        {/* NAVIGATION */}

        <div className="space-y-7 px-4 py-6">
          {Array.from({ length: 3 }, (_, groupIndex) => (
            <div key={groupIndex} className="space-y-3">
              <Skeleton className="ml-2 h-3 w-20" />

              {Array.from(
                {
                  length: groupIndex === 0 ? 6 : 3,
                },
                (_, itemIndex) => (
                  <Skeleton
                    key={itemIndex}
                    className="h-10 w-full rounded-lg"
                  />
                ),
              )}
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN WORKSPACE SKELETON */}

      <div
        className="
                    flex min-h-dvh
                    min-w-0 flex-1
                    flex-col
                "
      >
        {/* HEADER */}

        <header
          className="
                        flex h-16 shrink-0
                        items-center justify-between
                        gap-3 border-b
                        border-border
                        px-3 sm:px-5
                        lg:px-6 2xl:px-8
                    "
        >
          <div className="flex min-w-0 items-center gap-3">
            <Skeleton
              className="
                                size-10 shrink-0
                                rounded-xl lg:hidden
                            "
            />

            <Skeleton
              className="
                                h-5 w-24
                                sm:w-40
                            "
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Skeleton className="size-9 rounded-lg" />

            <Skeleton
              className="
                                size-10 rounded-full
                                sm:h-10 sm:w-28
                                sm:rounded-xl
                            "
            />
          </div>
        </header>

        {/* CONTENT */}

        <main
          className="
                        mx-auto w-full min-w-0
                        max-w-[1920px]
                        flex-1 space-y-6
                        px-4 py-5
                        sm:px-6 sm:py-6
                        lg:py-8 xl:px-8
                        2xl:px-10
                    "
        >
          {/* PAGE HEADING */}

          <div className="space-y-3">
            <Skeleton className="h-3 w-32" />

            <Skeleton className="h-9 w-72 max-w-full" />

            <Skeleton className="h-4 w-96 max-w-full" />
          </div>

          {/* STATISTICS */}

          <div
            className="
                            grid min-w-0
                            grid-cols-1 gap-4
                            sm:grid-cols-2
                            xl:grid-cols-4
                        "
          >
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-36 rounded-2xl" />
            ))}
          </div>

          {/* CONTENT PANELS */}

          <div
            className="
                            grid min-w-0
                            grid-cols-1 gap-4
                            xl:grid-cols-3
                        "
          >
            <Skeleton
              className="
                                h-72 w-full
                                rounded-2xl
                                xl:col-span-2
                            "
            />

            <Skeleton
              className="
                                h-72 w-full
                                rounded-2xl
                            "
            />
          </div>
        </main>
      </div>
    </div>
  );
}

// ================================
// AUTHENTICATED WORKSPACE
// ================================

async function ProtectedWorkspace({ children }: { children: ReactNode }) {
  const user = await requireSession();

  return (
    <AuthProvider initialUser={user}>
      <DashboardShell accountMenu={<UserMenu />}>{children}</DashboardShell>
    </AuthProvider>
  );
}

// ================================
// DASHBOARD LAYOUT
// ================================

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <ProtectedWorkspace>{children}</ProtectedWorkspace>
    </Suspense>
  );
}
