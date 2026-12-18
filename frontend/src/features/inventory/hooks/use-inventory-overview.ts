"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import type { UserRole } from "@/features/auth/types/auth.types";

import { fetchInventoryOverview } from "../inventory.api";

// ================================
// INVENTORY QUERY KEYS
// ================================

export const inventoryQueryKeys = {
  all: ["inventory"] as const,

  overview: (userId: string | undefined, role: UserRole | undefined) =>
    ["inventory", "overview", userId, role] as const,

  details: (
    inventoryId: string,
    userId: string | undefined,
    role: UserRole | undefined,
  ) => ["inventory", "details", inventoryId, userId, role] as const,

  movements: (
    inventoryId: string,
    userId: string | undefined,
    role: UserRole | undefined,
  ) => ["inventory", "movements", inventoryId, userId, role] as const,
};

// ================================
// INVENTORY OVERVIEW HOOK
// ================================

export function useInventoryOverview() {
  const { user, isAuthenticated, isLoggingOut, can } = useAuth();

  const canView = can(PERMISSIONS.INVENTORY_VIEW);

  return useQuery({
    queryKey: inventoryQueryKeys.overview(user?.id, user?.role),

    queryFn: ({ signal }) => fetchInventoryOverview(signal),

    enabled: isAuthenticated && Boolean(user?.id) && !isLoggingOut && canView,

    staleTime: 30000,

    gcTime: 5 * 60 * 1000,

    refetchOnMount: true,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,

    refetchInterval: false,

    retry: false,
  });
}
