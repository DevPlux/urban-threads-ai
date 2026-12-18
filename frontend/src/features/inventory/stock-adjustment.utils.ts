import type { InventoryRecord } from "./types/inventory.types";

import type { StockAdjustmentOperation } from "./types/stock-adjustment.types";

// ================================
// STOCK LIMITS
// ================================

export const MAX_ADJUSTMENT_QUANTITY = 1000000;

export const MAX_DATABASE_STOCK = 2147483647;

// ================================
// PREVIEW TYPES
// ================================

export interface StockAdjustmentPreview {
  previousStock: number;

  newStock: number;

  reservedStock: number;

  previousAvailableStock: number;

  newAvailableStock: number;

  previousSellableStock: number;

  newSellableStock: number;

  quantityDelta: number;

  newStockStatus: InventoryRecord["stockStatus"];
}

export type StockAdjustmentPreviewResult =
  | {
      valid: true;
      preview: StockAdjustmentPreview;
    }
  | {
      valid: false;
      message: string;
    };

// ================================
// OPERATION LABELS
// ================================

export function getStockAdjustmentOperationLabel(
  operation: StockAdjustmentOperation,
): string {
  switch (operation) {
    case "STOCK_IN":
      return "Stock in";

    case "STOCK_OUT":
      return "Stock out";

    case "ADJUSTMENT":
      return "Stock correction";
  }
}

// ================================
// STOCK HEALTH CALCULATION
// ================================

function calculateStockStatus(
  availableStock: number,
  lowStockLevel: number,
): InventoryRecord["stockStatus"] {
  if (availableStock === 0) {
    return "OUT_OF_STOCK";
  }

  if (availableStock <= lowStockLevel) {
    return "LOW_STOCK";
  }

  return "AVAILABLE";
}

// ================================
// STOCK ADJUSTMENT PREVIEW
// ================================

export function calculateStockAdjustmentPreview(
  record: InventoryRecord,
  operation: StockAdjustmentOperation,
  quantity: number,
): StockAdjustmentPreviewResult {
  // Validate the adjustment quantity.

  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 0 ||
    quantity > MAX_ADJUSTMENT_QUANTITY
  ) {
    return {
      valid: false,
      message: "Enter a whole number between 0 and 1,000,000.",
    };
  }

  if (operation !== "ADJUSTMENT" && quantity === 0) {
    return {
      valid: false,
      message: "Stock-in and stock-out quantities must be greater than zero.",
    };
  }

  const previousStock = record.quantity;

  let newStock: number;

  // Calculate the new physical quantity.

  switch (operation) {
    case "STOCK_IN":
      newStock = previousStock + quantity;
      break;

    case "STOCK_OUT":
      newStock = previousStock - quantity;
      break;

    case "ADJUSTMENT":
      newStock = quantity;
      break;

    default:
      return {
        valid: false,
        message: "Invalid stock operation.",
      };
  }

  // Validate the resulting quantity.

  if (newStock < 0) {
    return {
      valid: false,
      message: "Insufficient physical stock.",
    };
  }

  if (newStock > MAX_DATABASE_STOCK) {
    return {
      valid: false,
      message: "Stock quantity exceeds the database limit.",
    };
  }

  if (newStock < record.reservedStock) {
    return {
      valid: false,
      message: "Physical stock cannot be reduced below reserved stock.",
    };
  }

  if (newStock === previousStock) {
    return {
      valid: false,
      message: "This adjustment does not change the current stock.",
    };
  }

  // Calculate availability.

  const newAvailableStock = newStock - record.reservedStock;

  const newSellableStock = record.isCatalogueActive ? newAvailableStock : 0;

  // Return the validated preview.

  return {
    valid: true,

    preview: {
      previousStock,

      newStock,

      reservedStock: record.reservedStock,

      previousAvailableStock: record.availableStock,

      newAvailableStock,

      previousSellableStock: record.sellableStock,

      newSellableStock,

      quantityDelta: newStock - previousStock,

      newStockStatus: calculateStockStatus(
        newAvailableStock,
        record.lowStockLevel,
      ),
    },
  };
}
