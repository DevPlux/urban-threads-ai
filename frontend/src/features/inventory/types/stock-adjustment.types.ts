import type { z } from "zod";

import type {
  stockAdjustmentOperationSchema,
  stockAdjustmentRequestSchema,
  validatedStockAdjustmentResponseSchema,
} from "../inventory.schemas";

// ================================
// STOCK ADJUSTMENT TYPES
// ================================

export type StockAdjustmentOperation = z.infer<
  typeof stockAdjustmentOperationSchema
>;

export type StockAdjustmentRequest = z.infer<
  typeof stockAdjustmentRequestSchema
>;

export type StockAdjustmentResponse = z.infer<
  typeof validatedStockAdjustmentResponseSchema
>;

// ================================
// MUTATION VARIABLES
// ================================

export interface StockAdjustmentVariables {
  inventoryId: string;

  adjustment: StockAdjustmentRequest;
}
