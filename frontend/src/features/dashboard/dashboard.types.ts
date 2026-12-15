import type { z } from "zod";

import type {
  clothingSizeSchema,
  productStatusSchema,
  stockStatusSchema,
  inventorySummarySchema,
  productCategorySchema,
  productVariantSchema,
  dashboardProductSchema,
  dashboardCategorySchema,
  dashboardInventorySchema,
  dashboardOverviewSchema,
} from "./dashboard.schemas";

// ================================
// COMMON TYPES
// ================================

export type ClothingSize = z.infer<typeof clothingSizeSchema>;

export type ProductStatus = z.infer<typeof productStatusSchema>;

export type StockStatus = z.infer<typeof stockStatusSchema>;

// ================================
// BACKEND DATA TYPES
// ================================

export type InventorySummary = z.infer<typeof inventorySummarySchema>;

export type ProductCategory = z.infer<typeof productCategorySchema>;

export type ProductVariant = z.infer<typeof productVariantSchema>;

export type DashboardProduct = z.infer<typeof dashboardProductSchema>;

export type DashboardCategory = z.infer<typeof dashboardCategorySchema>;

export type DashboardInventory = z.infer<typeof dashboardInventorySchema>;

export type DashboardOverview = z.infer<typeof dashboardOverviewSchema>;

// ================================
// CHART DATA TYPES
// ================================

export interface CategoryStockData {
  categoryId: string;
  category: string;
  productCount: number;
  availableStock: number;
  unknownStockVariants: number;
}

export interface InventoryHealthData {
  name: string;
  value: number;
  status: "AVAILABLE" | "LOW_STOCK" | "OUT_OF_STOCK";
}

// ================================
// INVENTORY ALERT TYPES
// ================================

export type InventoryAlertStatus = "LOW_STOCK" | "OUT_OF_STOCK";

export interface InventoryAlert {
  variantId: string;
  productId: string;
  productName: string;
  productCode: string;
  sku: string;
  color: string;
  size: ClothingSize;
  availableStock: number;
  status: InventoryAlertStatus;
}
