import type { z } from "zod";

import type {
  inventoryStockStatusSchema,
  stockMovementTypeSchema,
  stockAdjustmentOperationSchema,
  inventoryRecordSchema,
  inventorySummarySchema,
  stockMovementSchema,
  inventoryOverviewSchema,
  stockAdjustmentResponseSchema,
  inventoryDetailsSchema,
} from "../inventory.schemas";

import type {
  ProductStatus,
  ClothingSize,
} from "@/features/products/types/products.types";

// ================================
// API RESPONSE TYPES
// ================================

export type InventoryStockStatus = z.infer<typeof inventoryStockStatusSchema>;

export type StockMovementType = z.infer<typeof stockMovementTypeSchema>;

export type StockAdjustmentOperation = z.infer<
  typeof stockAdjustmentOperationSchema
>;

export type InventoryRecord = z.infer<typeof inventoryRecordSchema>;

export type InventorySummary = z.infer<typeof inventorySummarySchema>;

export type StockMovement = z.infer<typeof stockMovementSchema>;

export type InventoryOverview = z.infer<typeof inventoryOverviewSchema>;

export type StockAdjustmentResponse = z.infer<
  typeof stockAdjustmentResponseSchema
>;

// ================================
// VIEW MODE
// ================================

export type InventoryViewMode = "table" | "grid";

// ================================
// FILTERS
// ================================

export type InventoryStockFilter = "ALL" | InventoryStockStatus;

export type InventoryProductStatusFilter = "ALL" | ProductStatus;

export type InventoryVariantStatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

export type InventoryAvailabilityFilter =
  | "ALL"
  | "SELLABLE"
  | "NOT_SELLABLE"
  | "CATALOGUE_ACTIVE"
  | "CATALOGUE_EXCLUDED"
  | "HAS_RESERVATIONS";

export type InventorySizeFilter = "ALL" | ClothingSize;

export type InventorySortOption =
  | "SKU_ASC"
  | "SKU_DESC"
  | "PRODUCT_ASC"
  | "PRODUCT_DESC"
  | "QUANTITY_ASC"
  | "QUANTITY_DESC"
  | "AVAILABLE_ASC"
  | "AVAILABLE_DESC"
  | "SELLABLE_ASC"
  | "SELLABLE_DESC"
  | "UPDATED_NEWEST"
  | "UPDATED_OLDEST";

export interface InventoryFilters {
  search: string;

  categoryId: string;

  stockStatus: InventoryStockFilter;

  productStatus: InventoryProductStatusFilter;

  variantStatus: InventoryVariantStatusFilter;

  availability: InventoryAvailabilityFilter;

  size: InventorySizeFilter;

  sort: InventorySortOption;
}

// ================================
// CATEGORY FILTER OPTION
// ================================

export interface InventoryCategoryOption {
  id: string;
  name: string;
}

// ================================
// STOCK ADJUSTMENT REQUEST
// ================================

export interface StockAdjustmentRequest {
  operation: StockAdjustmentOperation;

  quantity: number;

  reason: string;

  reference?: string;
}

export interface StockAdjustmentVariables {
  inventoryId: string;

  data: StockAdjustmentRequest;
}

// ================================
// STOCK ADJUSTMENT PREVIEW
// ================================

export interface StockAdjustmentPreview {
  previousQuantity: number;

  newQuantity: number;

  quantityDelta: number;

  reservedStock: number;

  newAvailableStock: number;

  newSellableStock: number;

  newStockStatus: InventoryStockStatus;

  isValid: boolean;

  error: string | null;
}

// ================================
// INVENTORY DETAILS
// ================================

export type InventoryDetails = z.infer<typeof inventoryDetailsSchema>;

export type StockMovementFilter = "ALL" | StockMovementType;

export type StockMovementSortOption =
  "NEWEST" | "OLDEST" | "QUANTITY_ASC" | "QUANTITY_DESC";

export interface StockMovementFilters {
  search: string;
  type: StockMovementFilter;
  sort: StockMovementSortOption;
}
