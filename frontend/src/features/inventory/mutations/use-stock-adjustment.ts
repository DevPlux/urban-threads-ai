"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { toast } from "sonner";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { adjustInventoryStock, InventoryApiError } from "../inventory.api";

import type {
  StockAdjustmentResponse,
  StockAdjustmentVariables,
} from "../types/stock-adjustment.types";

// ================================
// STOCK ADJUSTMENT MUTATION
// ================================

export function useStockAdjustment() {
  const queryClient = useQueryClient();

  const { user, isAuthenticated, isLoggingOut, can } = useAuth();

  // ================================
  // CACHE SYNCHRONIZATION
  // ================================

  async function synchronizeInventoryCaches() {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["inventory"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["products"],
      }),

      queryClient.invalidateQueries({
        queryKey: ["dashboard"],
      }),
    ]);
  }

  return useMutation<
    StockAdjustmentResponse,
    InventoryApiError,
    StockAdjustmentVariables
  >({
    mutationKey: ["inventory", "stock-adjustment", user?.id],

    // Never automatically retry a stock mutation.

    retry: false,

    // Do not queue an offline stock adjustment.

    networkMode: "always",

    // ================================
    // MUTATION EXECUTION
    // ================================

    mutationFn: async ({ inventoryId, adjustment }) => {
      if (!isAuthenticated || !user || isLoggingOut) {
        throw new InventoryApiError("Authentication required", 401);
      }

      if (user.role !== "OWNER" || !can(PERMISSIONS.INVENTORY_MANAGE)) {
        throw new InventoryApiError(
          "You do not have permission to adjust stock",
          403,
        );
      }

      return adjustInventoryStock(inventoryId, adjustment);
    },

    // ================================
    // SUCCESS HANDLING
    // ================================

    onSuccess: async (response) => {
      await synchronizeInventoryCaches();

      const delta = response.movement.quantityDelta;

      const formattedDelta = delta > 0 ? `+${delta}` : `${delta}`;

      toast.success("Stock adjusted successfully", {
        description:
          `${response.inventory.sku}: ` +
          `${formattedDelta} units. ` +
          `Physical stock: ${response.inventory.quantity}.`,
      });
    },

    // ================================
    // ERROR HANDLING
    // ================================

    onError: async (error) => {
      const requiresRefresh = [404, 409, 500, 502, 503, 504].includes(
        error.status,
      );

      if (requiresRefresh) {
        await synchronizeInventoryCaches();
      }

      toast.error("Stock adjustment unsuccessful", {
        description: error.message,
      });
    },
  });
}
