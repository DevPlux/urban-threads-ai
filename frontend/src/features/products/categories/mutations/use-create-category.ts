"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { CategoriesApiError, createCategory } from "../categories.api";

import { synchronizeCategoryQueries } from "./category-cache";

import type { CreateCategoryRequest } from "../categories.types";

// ================================
// CREATE CATEGORY MUTATION
// ================================

export function useCreateCategory() {
  const queryClient = useQueryClient();

  const { user, isAuthenticated, isLoggingOut, can } = useAuth();

  return useMutation({
    mutationFn: async (payload: CreateCategoryRequest) => {
      if (!isAuthenticated || !user || isLoggingOut) {
        throw new CategoriesApiError("Authentication required", 401);
      }

      if (user.role !== "OWNER" || !can(PERMISSIONS.PRODUCTS_MANAGE)) {
        throw new CategoriesApiError(
          "You do not have permission to create categories",
          403,
        );
      }

      return createCategory(payload);
    },

    onSuccess: async (category) => {
      toast.success("Category created successfully", {
        description: category.name,
      });

      await synchronizeCategoryQueries(queryClient);
    },

    onError: async (error) => {
      toast.error("Unable to create category", {
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });

      if (
        error instanceof CategoriesApiError &&
        [409, 502, 503, 504].includes(error.status)
      ) {
        await synchronizeCategoryQueries(queryClient);
      }
    },

    retry: false,
  });
}
