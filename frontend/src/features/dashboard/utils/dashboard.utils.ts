import type {
  DashboardOverview,
  CategoryStockData,
  InventoryHealthData,
  InventoryAlert,
} from "../dashboard.types";

// ================================
// NUMBER FORMATTING
// ================================

const numberFormatter = new Intl.NumberFormat("en-LK");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

// ================================
// CURRENCY FORMATTING
// ================================

const currencyFormatter = new Intl.NumberFormat("en-LK", {
  style: "currency",
  currency: "LKR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(value: number | string): string {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "—";
  }

  return currencyFormatter.format(amount);
}

// ================================
// DASHBOARD TIMESTAMP
// ================================

export function formatDashboardTime(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unavailable";
  }

  return new Intl.DateTimeFormat("en-LK", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Colombo",
  }).format(date);
}

// ================================
// CATEGORY STOCK DISTRIBUTION
// ================================

export function getCategoryStockData(
  overview: DashboardOverview,
): CategoryStockData[] {
  const categoryMap = new Map<string, CategoryStockData>();

  for (const category of overview.categories) {
    categoryMap.set(category.id, {
      categoryId: category.id,
      category: category.name,
      productCount: 0,
      availableStock: 0,
      unknownStockVariants: 0,
    });
  }

  for (const product of overview.products) {
    if (product.status !== "ACTIVE") {
      continue;
    }

    const categoryId = product.category.id;

    let category = categoryMap.get(categoryId);

    if (!category) {
      category = {
        categoryId,
        category: product.category.name,
        productCount: 0,
        availableStock: 0,
        unknownStockVariants: 0,
      };

      categoryMap.set(categoryId, category);
    }

    category.productCount += 1;

    for (const variant of product.variants) {
      if (
        variant.availableStock === null ||
        variant.stockStatus === "UNKNOWN"
      ) {
        category.unknownStockVariants += 1;
        continue;
      }

      category.availableStock += variant.availableStock;
    }
  }

  return Array.from(categoryMap.values()).sort(
    (a, b) =>
      b.availableStock - a.availableStock ||
      a.category.localeCompare(b.category),
  );
}

// ================================
// INVENTORY HEALTH DISTRIBUTION
// ================================

export function getInventoryHealthData(
  overview: DashboardOverview,
): InventoryHealthData[] {
  const summary = overview.inventorySummary;

  return [
    {
      name: "Healthy stock",
      value: summary.availableVariants,
      status: "AVAILABLE",
    },
    {
      name: "Low stock",
      value: summary.lowStockVariants,
      status: "LOW_STOCK",
    },
    {
      name: "Out of stock",
      value: summary.outOfStockVariants,
      status: "OUT_OF_STOCK",
    },
  ];
}

// ================================
// OVERVIEW STATISTICS
// ================================

export function getOverviewStatistics(overview: DashboardOverview) {
  const summary = overview.inventorySummary;

  const activeProducts = overview.products.filter(
    (product) => product.status === "ACTIVE",
  );

  return {
    activeProducts: activeProducts.length,

    totalCategories: overview.categories.length,

    activeVariants: summary.activeVariants,

    totalQuantity: summary.totalQuantity,

    availableStock: summary.totalAvailable,

    reservedStock: summary.totalReserved,

    healthyVariants: summary.availableVariants,

    lowStockVariants: summary.lowStockVariants,

    outOfStockVariants: summary.outOfStockVariants,

    inventoryAlerts: summary.lowStockVariants + summary.outOfStockVariants,
  };
}

// ================================
// INVENTORY ALERTS
// ================================

export function getInventoryAlerts(
  overview: DashboardOverview,
): InventoryAlert[] {
  const alerts = new Map<string, InventoryAlert>();

  // LOW-STOCK INVENTORY RECORDS

  for (const item of overview.lowStock) {
    if (
      !item.isActive ||
      item.productStatus !== "ACTIVE" ||
      item.stockStatus !== "LOW_STOCK"
    ) {
      continue;
    }

    alerts.set(item.variantId, {
      variantId: item.variantId,
      productId: item.productId,
      productName: item.productName,
      productCode: item.productCode,
      sku: item.sku,
      color: item.color,
      size: item.size,
      availableStock: item.availableStock,
      status: "LOW_STOCK",
    });
  }

  // OUT-OF-STOCK PRODUCT VARIANTS

  for (const product of overview.products) {
    if (product.status !== "ACTIVE") {
      continue;
    }

    for (const variant of product.variants) {
      if (
        variant.stockStatus !== "OUT_OF_STOCK" ||
        variant.availableStock !== 0
      ) {
        continue;
      }

      alerts.set(variant.id, {
        variantId: variant.id,
        productId: product.id,
        productName: product.name,
        productCode: product.productCode,
        sku: variant.sku,
        color: variant.color,
        size: variant.size,
        availableStock: 0,
        status: "OUT_OF_STOCK",
      });
    }
  }

  // SORT BY PRIORITY

  return Array.from(alerts.values()).sort((a, b) => {
    if (a.status !== b.status) {
      return a.status === "OUT_OF_STOCK" ? -1 : 1;
    }

    return (
      a.availableStock - b.availableStock ||
      a.productName.localeCompare(b.productName) ||
      a.sku.localeCompare(b.sku)
    );
  });
}
