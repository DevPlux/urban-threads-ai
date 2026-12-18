import { z } from "zod";

import {
  stockAdjustmentOperationSchema,
  stockAdjustmentRequestSchema,
} from "../inventory.schemas";

import type { StockAdjustmentRequest } from "../types/stock-adjustment.types";

import { MAX_ADJUSTMENT_QUANTITY } from "../stock-adjustment.utils";

// ================================
// FORM SCHEMA
// ================================

export const stockAdjustmentFormSchema = z
  .object({
    operation: stockAdjustmentOperationSchema,

    quantity: z
      .string()
      .trim()
      .min(1, "Quantity is required")
      .regex(/^\d+$/, "Quantity must be a non-negative whole number")
      .refine(
        (value) => {
          const quantity = Number(value);

          return (
            Number.isSafeInteger(quantity) &&
            quantity <= MAX_ADJUSTMENT_QUANTITY
          );
        },
        {
          message: "Quantity cannot exceed 1,000,000",
        },
      ),

    reason: z
      .string()
      .trim()
      .min(1, "An adjustment reason is required")
      .max(500, "Reason cannot exceed 500 characters"),

    reference: z
      .string()
      .trim()
      .max(100, "Reference cannot exceed 100 characters"),
  })
  .superRefine((data, ctx) => {
    if (data.operation !== "ADJUSTMENT" && Number(data.quantity) === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["quantity"],
        message: "Quantity must be greater than zero",
      });
    }
  });

// ================================
// FORM VALUES
// ================================

export type StockAdjustmentFormValues = z.infer<
  typeof stockAdjustmentFormSchema
>;

// ================================
// DEFAULT VALUES
// ================================

export const DEFAULT_STOCK_ADJUSTMENT_FORM_VALUES: StockAdjustmentFormValues = {
  operation: "STOCK_IN",

  quantity: "",

  reason: "",

  reference: "",
};

// ================================
// BUILD REQUEST PAYLOAD
// ================================

export function buildStockAdjustmentPayload(
  values: StockAdjustmentFormValues,
): StockAdjustmentRequest {
  const validated = stockAdjustmentFormSchema.parse(values);

  return stockAdjustmentRequestSchema.parse({
    operation: validated.operation,

    quantity: Number(validated.quantity),

    reason: validated.reason,

    ...(validated.reference
      ? {
          reference: validated.reference,
        }
      : {}),
  });
}
