"use client";

import { useAuth } from "@/features/auth/context/auth-context";

import { useDashboardOverview } from "../hooks/use-dashboard-overview";

import DashboardOverviewHeader from "./dashboard-overview-header";
import DashboardOverviewSkeleton from "./dashboard-overview-skeleton";
import DashboardOverviewError from "./dashboard-overview-error";

import DashboardStatistics from "./dashboard-statistics";
import InventoryHealthChart from "./inventory-health-chart";
import CategoryStockChart from "./category-stock-chart";
import InventoryAlerts from "./inventory-alerts";
import AiIntelligencePreview from "./ai-intelligence-preview";

// ================================
// DASHBOARD OVERVIEW
// ================================

export default function DashboardOverview() {
  const { user, isAuthenticated, isLoggingOut } = useAuth();

  const overviewQuery = useDashboardOverview();

  // ================================
  // AUTHENTICATION STATE
  // ================================

  if (isLoggingOut) {
    return (
      <div role="status" className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">Signing out...</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div role="status" className="flex min-h-64 items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Authentication required.
        </p>
      </div>
    );
  }

  // ================================
  // ERROR STATE
  // ================================

  if (overviewQuery.isError) {
    return (
      <DashboardOverviewError
        error={overviewQuery.error}
        isRetrying={overviewQuery.isFetching}
        onRetry={() => {
          void overviewQuery.refetch();
        }}
      />
    );
  }

  // ================================
  // INITIAL LOADING STATE
  // ================================

  if (overviewQuery.isLoading) {
    return <DashboardOverviewSkeleton />;
  }

  // ================================
  // MISSING DATA STATE
  // ================================

  if (!overviewQuery.data) {
    return (
      <DashboardOverviewError
        error={new Error("Dashboard data unavailable")}
        isRetrying={overviewQuery.isFetching}
        onRetry={() => {
          void overviewQuery.refetch();
        }}
      />
    );
  }

  const overview = overviewQuery.data;

  // ================================
  // DASHBOARD CONTENT
  // ================================

  return (
    <div className="w-full min-w-0 space-y-6 2xl:space-y-8">
      {/* OVERVIEW HEADER */}

      <DashboardOverviewHeader
        firstName={user.firstName}
        lastUpdatedAt={overviewQuery.dataUpdatedAt}
        isRefreshing={overviewQuery.isFetching}
        onRefresh={() => {
          void overviewQuery.refetch();
        }}
      />

      {/* BUSINESS STATISTICS */}

      <DashboardStatistics overview={overview} />

      {/* INVENTORY CHARTS */}

      <section
        aria-label="Inventory analytics"
        className="
          grid w-full min-w-0
          grid-cols-1 gap-4
          xl:grid-cols-2
          2xl:gap-5
        "
      >
        <InventoryHealthChart overview={overview} />

        <CategoryStockChart overview={overview} />
      </section>

      {/* INVENTORY ALERTS AND AI PREVIEW */}

      <section
        aria-label="Business operations"
        className="
          grid w-full min-w-0
          grid-cols-1 gap-4
          xl:grid-cols-3
          2xl:gap-5
        "
      >
        <div className="min-w-0 xl:col-span-2">
          <InventoryAlerts overview={overview} />
        </div>

        <div className="min-w-0">
          <AiIntelligencePreview />
        </div>
      </section>
    </div>
  );
}
