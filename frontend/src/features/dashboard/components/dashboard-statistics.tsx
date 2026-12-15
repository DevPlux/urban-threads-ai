import { Shirt, Layers3, Package, TriangleAlert } from "lucide-react";

import type { DashboardOverview } from "../dashboard.types";

import { formatNumber, getOverviewStatistics } from "../utils/dashboard.utils";

import DashboardStatCard from "./dashboard-stat-card";

// ================================
// COMPONENT PROPS
// ================================

interface DashboardStatisticsProps {
  overview: DashboardOverview;
}

// ================================
// DASHBOARD STATISTICS
// ================================

export default function DashboardStatistics({
  overview,
}: DashboardStatisticsProps) {
  const stats = getOverviewStatistics(overview);

  return (
    <section
      aria-label="Business statistics"
      className="
                grid min-w-0
                grid-cols-1 gap-4
                sm:grid-cols-2
                xl:grid-cols-4
                2xl:gap-5
            "
    >
      {/* ACTIVE PRODUCTS */}

      <DashboardStatCard
        title="Active products"
        value={formatNumber(stats.activeProducts)}
        description={`${formatNumber(
          stats.totalCategories,
        )} categories in catalogue`}
        icon={Shirt}
        variant="primary"
      />

      {/* ACTIVE VARIANTS */}

      <DashboardStatCard
        title="Active variants"
        value={formatNumber(stats.activeVariants)}
        description="Active size and color variations"
        icon={Layers3}
        variant="info"
      />

      {/* AVAILABLE STOCK */}

      <DashboardStatCard
        title="Available stock"
        value={formatNumber(stats.availableStock)}
        description={`${formatNumber(
          stats.reservedStock,
        )} units currently reserved`}
        icon={Package}
        variant="success"
      />

      {/* INVENTORY ALERTS */}

      <DashboardStatCard
        title="Inventory alerts"
        value={formatNumber(stats.inventoryAlerts)}
        description={
          `${stats.lowStockVariants} low stock · ` +
          `${stats.outOfStockVariants} out of stock`
        }
        icon={TriangleAlert}
        variant={stats.inventoryAlerts > 0 ? "warning" : "success"}
      />
    </section>
  );
}
