"use client";

import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import { useInventoryOverview } from "../hooks/use-inventory-overview";

import { InventoryApiError } from "../inventory.api";

import InventoryOverviewHeader from "./inventory-overview-header";

import InventoryStatistics from "./inventory-statistics";

import WarehouseStockDistribution from "./warehouse-stock-distribution";

import InventoryStockHealth from "./inventory-stock-health";

import InventoryOverviewSkeleton from "./inventory-overview-skeleton";

import InventoryOverviewError from "./inventory-overview-error";

import InventoryRecords from "./inventory-records";

// ================================
// INVENTORY OVERVIEW
// ================================

export default function InventoryOverview() {
  const {
    isAuthenticated,
    isLoading: isAuthLoading,
    isLoggingOut,
    can,
  } = useAuth();

  const { data, error, isPending, isFetching, dataUpdatedAt, refetch } =
    useInventoryOverview();

  const canView = can(PERMISSIONS.INVENTORY_VIEW);

  // ================================
  // REFRESH HANDLER
  // ================================

  const handleRefresh = () => {
    void refetch();
  };

  // ================================
  // AUTHENTICATION STATES
  // ================================

  if (isAuthLoading || isLoggingOut) {
    return <InventoryOverviewSkeleton />;
  }

  if (!isAuthenticated) {
    return (
      <InventoryOverviewError
        error={
          new InventoryApiError("Please sign in to access inventory.", 401)
        }
        isRetrying={false}
        onRetry={() => undefined}
      />
    );
  }

  if (!canView) {
    return (
      <InventoryOverviewError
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
  // FATAL AUTHORIZATION ERRORS
  // ================================

  const isFatalError =
    error instanceof InventoryApiError && [401, 403].includes(error.status);

  if (error && isFatalError) {
    return (
      <InventoryOverviewError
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
      return <InventoryOverviewSkeleton />;
    }

    return (
      <InventoryOverviewError
        error={error ?? new Error("Inventory information is unavailable.")}
        isRetrying={isFetching}
        onRetry={handleRefresh}
      />
    );
  }

  // ================================
  // VALIDATED INVENTORY DATA
  // ================================

  const { summary, records } = data;

  return (
    <div className="min-w-0 space-y-6 sm:space-y-8">
      {/* PAGE HEADER */}

      <InventoryOverviewHeader
        lastUpdatedAt={dataUpdatedAt}
        isRefreshing={isFetching}
        onRefresh={handleRefresh}
      />

      {/* STALE DATA WARNING */}

      {error && (
        <Alert
          className="
            border-amber-500/30
            bg-amber-500/5
          "
        >
          <AlertTriangle className="size-4" />

          <AlertTitle>Inventory refresh failed</AlertTitle>

          <AlertDescription>
            Previously loaded information is being displayed. Refresh before
            relying on these stock quantities.
          </AlertDescription>
        </Alert>
      )}

      {/* STATISTICS */}

      <InventoryStatistics summary={summary} />

      {/* ANALYTICS */}

      <section
        aria-label="Inventory analytics"
        className="
          grid min-w-0 grid-cols-1
          gap-4 lg:grid-cols-2
        "
      >
        <WarehouseStockDistribution summary={summary} />

        <InventoryStockHealth summary={summary} />
      </section>

      {/* INVENTORY RECORDS */}

      <InventoryRecords records={records} />
    </div>
  );
}
