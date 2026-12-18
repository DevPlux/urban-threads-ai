"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import type { UserRole } from "@/features/auth/types/auth.types";

import { fetchCategories } from "../categories.api";

// ================================
// CATEGORY QUERY KEYS
// ================================

export const categoryQueryKeys = {
  all: ["categories"] as const,

  list: (userId: string | undefined, role: UserRole | undefined) =>
    ["categories", "list", userId, role] as const,
};

// ================================
// USE CATEGORIES
// ================================

export function useCategories(enabled = true) {
  const { user, isAuthenticated, isLoggingOut, can } = useAuth();

  const canView = can(PERMISSIONS.PRODUCTS_VIEW);

  return useQuery({
    queryKey: categoryQueryKeys.list(user?.id, user?.role),

    queryFn: ({ signal }) => fetchCategories(signal),

    enabled:
      enabled &&
      isAuthenticated &&
      Boolean(user?.id) &&
      !isLoggingOut &&
      canView,

    staleTime: 60 * 1000,

    gcTime: 5 * 60 * 1000,

    refetchOnMount: true,

    refetchOnWindowFocus: false,

    refetchOnReconnect: true,

    refetchInterval: false,

    retry: false,
  });
}
