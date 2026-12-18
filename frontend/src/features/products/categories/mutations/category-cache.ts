import type { QueryClient } from "@tanstack/react-query";

import { categoryQueryKeys } from "../hooks/use-categories";

import { productQueryKeys } from "../../hooks/use-product-catalogue";

// ================================
// CATEGORY CACHE SYNCHRONIZATION
// ================================

export async function synchronizeCategoryQueries(
  queryClient: QueryClient,
): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({
      queryKey: categoryQueryKeys.all,
    }),

    queryClient.invalidateQueries({
      queryKey: productQueryKeys.all,
    }),

    queryClient.invalidateQueries({
      queryKey: ["dashboard"],
    }),

    queryClient.invalidateQueries({
      queryKey: ["inventory"],
    }),
  ]);
}
