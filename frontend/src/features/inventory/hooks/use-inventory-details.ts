"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { fetchInventoryDetails } from "../inventory-details.api";

import { inventoryQueryKeys } from "./use-inventory-overview";

// ================================
// INVENTORY DETAILS QUERY
// ================================

export function useInventoryDetails(inventoryId: string) {
  const { user, isAuthenticated, isLoading, isLoggingOut, can } = useAuth();

  const canView = can(PERMISSIONS.INVENTORY_VIEW);

  const enabled =
    isAuthenticated &&
    !isLoading &&
    !isLoggingOut &&
    canView &&
    Boolean(user?.id) &&
    Boolean(inventoryId);

  return useQuery({
    queryKey: inventoryQueryKeys.details(
      inventoryId,
      user?.id ?? "",
      user?.role ?? "STAFF",
    ),

    queryFn: ({ signal }) => fetchInventoryDetails(inventoryId, signal),

    enabled,

    staleTime: 30_000,

    gcTime: 5 * 60_000,

    refetchOnMount: true,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,

    refetchInterval: false,

    retry: false,
  });
}
