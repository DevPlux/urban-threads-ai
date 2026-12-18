"use client";

import { useState } from "react";

import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { useInventoryDetails } from "../hooks/use-inventory-details";

import { InventoryApiError } from "../inventory.api";

import type { InventoryRecord } from "../types/inventory.types";

import InventoryDetailsSkeleton from "./inventory-details-skeleton";

import InventoryDetailsError from "./inventory-details-error";

import InventoryDetailsHeader from "./inventory-details-header";

import InventoryDetailsStatistics from "./inventory-details-statistics";

import InventoryDetailsInformation from "./inventory-details-information";

import StockMovementStatistics from "./stock-movement-statistics";

import StockHistoryChart from "./stock-history-chart";

import StockMovementHistory from "./stock-movement-history";

import StockAdjustmentDialog from "./stock-adjustment-dialog";

// ================================
// PROPS
// ================================

interface InventoryDetailsProps {
  inventoryId: string;
}

// ================================
// INVENTORY DETAILS
// ================================

export default function InventoryDetails({
  inventoryId,
}: InventoryDetailsProps) {
  // ================================
  // AUTHENTICATION & PERMISSIONS
  // ================================

  const {
    user,
    isAuthenticated,
    isLoading: isAuthLoading,
    isLoggingOut,
    can,
  } = useAuth();

  const canView = can(PERMISSIONS.INVENTORY_VIEW);

  const canManage =
    isAuthenticated &&
    !isLoggingOut &&
    user?.role === "OWNER" &&
    can(PERMISSIONS.INVENTORY_MANAGE);

  // ================================
  // INVENTORY QUERY
  // ================================

  const { data, error, isPending, isFetching, dataUpdatedAt, refetch } =
    useInventoryDetails(inventoryId);

  // ================================
  // STOCK ADJUSTMENT STATE
  // ================================

  const [selectedInventory, setSelectedInventory] =
    useState<InventoryRecord | null>(null);

  // ================================
  // EVENT HANDLERS
  // ================================

  const handleRefresh = () => {
    void refetch();
  };

  const handleAdjustStock = () => {
    if (!canManage || !data || error || isFetching || selectedInventory) {
      return;
    }

    // Preserve a consistent record snapshot
    // throughout the adjustment workflow.

    setSelectedInventory(data.record);
  };

  const handleAdjustmentOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedInventory(null);
    }
  };

  // ================================
  // AUTHENTICATION STATES
  // ================================

  if (isAuthLoading || isLoggingOut) {
    return <InventoryDetailsSkeleton />;
  }

  if (!isAuthenticated) {
    return (
      <InventoryDetailsError
        error={
          new InventoryApiError(
            "Please sign in to view inventory details.",
            401,
          )
        }
        isRetrying={false}
        onRetry={() => undefined}
      />
    );
  }

  if (!canView) {
    return (
      <InventoryDetailsError
        error={
          new InventoryApiError(
            "You do not have permission to view inventory.",
            403,
          )
        }
        isRetrying={false}
        onRetry={() => undefined}
      />
    );
  }

  // ================================
  // FATAL ERRORS
  // ================================

  const isFatalError =
    error instanceof InventoryApiError &&
    [400, 401, 403, 404].includes(error.status);

  if (error && isFatalError) {
    return (
      <InventoryDetailsError
        error={error}
        isRetrying={isFetching}
        onRetry={handleRefresh}
      />
    );
  }

  // ================================
  // LOADING AND ERROR STATES
  // ================================

  if (!data) {
    if (isPending) {
      return <InventoryDetailsSkeleton />;
    }

    return (
      <InventoryDetailsError
        error={error ?? new Error("Inventory details are unavailable.")}
        isRetrying={isFetching}
        onRetry={handleRefresh}
      />
    );
  }

  // ================================
  // VALIDATED INVENTORY DATA
  // ================================

  const { record, movements } = data;

  const adjustmentDisabled =
    Boolean(error) || isFetching || selectedInventory !== null;

  // ================================
  // RENDER
  // ================================

  return (
    <>
      <div className="min-w-0 space-y-6 sm:space-y-8">
        {/* INVENTORY HEADER */}

        <InventoryDetailsHeader
          record={record}
          lastUpdatedAt={dataUpdatedAt}
          isRefreshing={isFetching}
          onRefresh={handleRefresh}
          canManage={canManage}
          adjustmentDisabled={adjustmentDisabled}
          onAdjustStock={handleAdjustStock}
        />

        {/* STALE DATA WARNING */}

        {error && (
          <Alert className="border-amber-500/30 bg-amber-500/5">
            <AlertTriangle className="size-4" />

            <AlertTitle>Inventory refresh failed</AlertTitle>

            <AlertDescription>
              Previously loaded inventory information is being displayed.
              {canManage
                ? " Stock adjustment is temporarily disabled. Refresh successfully before making changes."
                : " Refresh before relying on these stock quantities."}
            </AlertDescription>
          </Alert>
        )}

        {/* CURRENT STOCK STATISTICS */}

        <InventoryDetailsStatistics record={record} />

        {/* PRODUCT AND VARIANT INFORMATION */}

        <InventoryDetailsInformation record={record} />

        {/* HISTORICAL MOVEMENT STATISTICS */}

        <StockMovementStatistics movements={movements} />

        {/* HISTORICAL STOCK CHART */}

        <StockHistoryChart movements={movements} />

        {/* SEARCHABLE MOVEMENT HISTORY */}

        <StockMovementHistory movements={movements} />
      </div>

      {/* STOCK ADJUSTMENT DIALOG */}

      {canManage && selectedInventory && (
        <StockAdjustmentDialog
          key={selectedInventory.id}
          record={selectedInventory}
          open={true}
          onOpenChange={handleAdjustmentOpenChange}
        />
      )}
    </>
  );
}
