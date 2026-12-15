"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/context/auth-context";

import { fetchDashboardOverview, DashboardApiError } from "../dashboard.api";

// ================================
// QUERY KEYS
// ================================

export const dashboardQueryKeys = {
  all: ["dashboard"] as const,

  overview: (userId: string | undefined) =>
    ["dashboard", "overview", userId] as const,
};

// ================================
// DASHBOARD OVERVIEW HOOK
// ================================

export function useDashboardOverview() {
  const { user, isAuthenticated, isLoggingOut } = useAuth();

  return useQuery({
    queryKey: dashboardQueryKeys.overview(user?.id),

    queryFn: ({ signal }) => fetchDashboardOverview(signal),

    enabled: isAuthenticated && Boolean(user?.id) && !isLoggingOut,

    staleTime: 30_000,

    gcTime: 5 * 60_000,

    refetchOnWindowFocus: true,

    refetchOnReconnect: true,

    refetchInterval: 60_000,

    refetchIntervalInBackground: false,

    retry: (failureCount, error) => {
      if (
        error instanceof DashboardApiError &&
        error.status >= 400 &&
        error.status < 500
      ) {
        return false;
      }

      return failureCount < 1;
    },
  });
}
