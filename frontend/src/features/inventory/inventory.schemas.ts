import { z } from "zod";

import {
  clothingSizeSchema,
  productStatusSchema,
  productPriceSchema,
  currencySchema,
} from "@/features/products/products.schemas";

// ================================
// INVENTORY ENUMS
// ================================

export const inventoryStockStatusSchema = z.enum([
  "AVAILABLE",
  "LOW_STOCK",
  "OUT_OF_STOCK",
]);

export const stockMovementTypeSchema = z.enum([
  "STOCK_IN",
  "STOCK_OUT",
  "ADJUSTMENT",
  "RESERVATION",
  "RELEASE",
]);

export const stockAdjustmentOperationSchema = z.enum([
  "STOCK_IN",
  "STOCK_OUT",
  "ADJUSTMENT",
]);

// ================================
// SHARED VALIDATION
// ================================

const quantitySchema = z
  .number()
  .int()
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER);

const timestampSchema = z.iso.datetime();

// ================================
// INVENTORY RECORD
// ================================

export const inventoryRecordSchema = z
  .object({
    id: z.uuid(),

    // Product information

    productId: z.uuid(),
    productCode: z.string().min(1),
    productName: z.string().min(1),

    category: z.string().min(1),
    categoryId: z.uuid(),

    productStatus: productStatusSchema,
    imageUrl: z.string().nullable(),

    // Variant information

    variantId: z.uuid(),
    sku: z.string().min(1),
    color: z.string().min(1),
    size: clothingSizeSchema,
    isActive: z.boolean(),

    // Pricing

    price: productPriceSchema,
    currency: currencySchema,

    // Inventory quantities

    quantity: quantitySchema,
    reservedStock: quantitySchema,
    availableStock: quantitySchema,
    lowStockLevel: quantitySchema,

    // Stock health

    stockStatus: inventoryStockStatusSchema,

    // Catalogue eligibility

    isCatalogueActive: z.boolean(),
    isSellable: z.boolean(),
    sellableStock: quantitySchema,

    // Timestamps

    createdAt: timestampSchema,
    updatedAt: timestampSchema,
  })
  .superRefine((record, ctx) => {
    const expectedAvailable = record.quantity - record.reservedStock;

    if (
      record.reservedStock > record.quantity ||
      record.availableStock !== expectedAvailable
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["availableStock"],
        message: "Invalid inventory quantities",
      });
    }

    const expectedCatalogueActive =
      record.productStatus === "ACTIVE" && record.isActive;

    if (record.isCatalogueActive !== expectedCatalogueActive) {
      ctx.addIssue({
        code: "custom",
        path: ["isCatalogueActive"],
        message: "Invalid catalogue eligibility",
      });
    }

    const expectedSellableStock = expectedCatalogueActive
      ? expectedAvailable
      : 0;

    if (record.sellableStock !== expectedSellableStock) {
      ctx.addIssue({
        code: "custom",
        path: ["sellableStock"],
        message: "Invalid sellable stock",
      });
    }

    if (record.isSellable !== expectedSellableStock > 0) {
      ctx.addIssue({
        code: "custom",
        path: ["isSellable"],
        message: "Invalid sellable status",
      });
    }

    const expectedStockStatus =
      expectedAvailable === 0
        ? "OUT_OF_STOCK"
        : expectedAvailable <= record.lowStockLevel
          ? "LOW_STOCK"
          : "AVAILABLE";

    if (record.stockStatus !== expectedStockStatus) {
      ctx.addIssue({
        code: "custom",
        path: ["stockStatus"],
        message: "Invalid stock health status",
      });
    }
  });

// ================================
// INVENTORY SUMMARY
// ================================

export const inventorySummarySchema = z
  .object({
    totalInventoryRecords: quantitySchema,
    activeVariants: quantitySchema,

    totalQuantity: quantitySchema,
    totalReserved: quantitySchema,
    totalAvailable: quantitySchema,

    availableVariants: quantitySchema,
    lowStockVariants: quantitySchema,
    outOfStockVariants: quantitySchema,

    totalPhysicalStock: quantitySchema,
    totalWarehouseReservedStock: quantitySchema,
    totalWarehouseAvailableStock: quantitySchema,

    totalSellableStock: quantitySchema,
    sellableVariants: quantitySchema,

    excludedInventoryRecords: quantitySchema,
    excludedPhysicalStock: quantitySchema,
    excludedReservedStock: quantitySchema,
    excludedAvailableStock: quantitySchema,

    inactiveVariantRecords: quantitySchema,
    inactiveProductRecords: quantitySchema,
    archivedProductRecords: quantitySchema,

    generatedAt: timestampSchema,
  })
  .superRefine((summary, ctx) => {
    const checks = [
      {
        valid:
          summary.totalPhysicalStock ===
          summary.totalQuantity + summary.excludedPhysicalStock,
        field: "totalPhysicalStock",
      },
      {
        valid:
          summary.totalAvailable ===
          summary.totalQuantity - summary.totalReserved,
        field: "totalAvailable",
      },
      {
        valid:
          summary.totalWarehouseReservedStock ===
          summary.totalReserved + summary.excludedReservedStock,
        field: "totalWarehouseReservedStock",
      },
      {
        valid:
          summary.totalWarehouseAvailableStock ===
          summary.totalPhysicalStock - summary.totalWarehouseReservedStock,
        field: "totalWarehouseAvailableStock",
      },
      {
        valid:
          summary.excludedAvailableStock ===
          summary.excludedPhysicalStock - summary.excludedReservedStock,
        field: "excludedAvailableStock",
      },
      {
        valid:
          summary.totalSellableStock === summary.totalAvailable &&
          summary.totalSellableStock ===
            summary.totalWarehouseAvailableStock -
              summary.excludedAvailableStock,
        field: "totalSellableStock",
      },
      {
        valid:
          summary.totalInventoryRecords ===
          summary.activeVariants + summary.excludedInventoryRecords,
        field: "totalInventoryRecords",
      },
      {
        valid:
          summary.activeVariants ===
          summary.availableVariants +
            summary.lowStockVariants +
            summary.outOfStockVariants,
        field: "activeVariants",
      },
      {
        valid:
          summary.sellableVariants ===
          summary.availableVariants + summary.lowStockVariants,
        field: "sellableVariants",
      },
    ];

    for (const check of checks) {
      if (!check.valid) {
        ctx.addIssue({
          code: "custom",
          path: [check.field],
          message: "Inconsistent inventory summary",
        });
      }
    }
  });

// ================================
// STOCK MOVEMENT
// ================================

export const stockMovementSchema = z
  .object({
    id: z.uuid(),
    inventoryId: z.uuid(),

    type: stockMovementTypeSchema,

    quantityDelta: z.number().int(),
    reservedDelta: z.number().int(),

    previousStock: quantitySchema,
    newStock: quantitySchema,

    reason: z.string().nullable(),
    reference: z.string().nullable(),

    createdAt: timestampSchema,
  })
  .superRefine((movement, ctx) => {
    if (movement.previousStock + movement.quantityDelta !== movement.newStock) {
      ctx.addIssue({
        code: "custom",
        path: ["quantityDelta"],
        message: "Inconsistent stock movement",
      });
    }
  });

// ================================
// RESPONSE SCHEMAS
// ================================

export const inventoryRecordsResponseSchema = z.array(inventoryRecordSchema);

export const stockMovementsResponseSchema = z.array(stockMovementSchema);

export const inventoryOverviewSchema = z.object({
  summary: inventorySummarySchema,
  records: inventoryRecordsResponseSchema,
});

export const stockAdjustmentResponseSchema = z.object({
  message: z.string().min(1),
  inventory: inventoryRecordSchema,
  movement: stockMovementSchema,
});

// ================================
// STOCK ADJUSTMENT REQUEST
// ================================

export const stockAdjustmentRequestSchema = z
  .object({
    operation: stockAdjustmentOperationSchema,

    quantity: z
      .number()
      .int("Quantity must be a whole number")
      .min(0, "Quantity cannot be negative")
      .max(1000000, "Quantity cannot exceed 1,000,000"),

    reason: z
      .string()
      .trim()
      .min(1, "An adjustment reason is required")
      .max(500, "Reason cannot exceed 500 characters"),

    reference: z
      .string()
      .trim()
      .max(100, "Reference cannot exceed 100 characters")
      .optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.operation !== "ADJUSTMENT" && data.quantity <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["quantity"],
        message: "Quantity must be greater than zero",
      });
    }
  });

// ================================
// ADJUSTMENT RESPONSE CONSISTENCY
// ================================

export const validatedStockAdjustmentResponseSchema =
  stockAdjustmentResponseSchema.superRefine(({ inventory, movement }, ctx) => {
    if (movement.inventoryId !== inventory.id) {
      ctx.addIssue({
        code: "custom",
        path: ["movement", "inventoryId"],
        message: "Inventory movement identity mismatch",
      });
    }

    if (movement.newStock !== inventory.quantity) {
      ctx.addIssue({
        code: "custom",
        path: ["movement", "newStock"],
        message: "Inventory movement quantity mismatch",
      });
    }

    if (movement.reservedDelta !== 0 || movement.quantityDelta === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["movement"],
        message: "Invalid stock adjustment movement",
      });
    }

    if (!stockAdjustmentOperationSchema.safeParse(movement.type).success) {
      ctx.addIssue({
        code: "custom",
        path: ["movement", "type"],
        message: "Invalid adjustment operation",
      });
    }

    if (
      (movement.type === "STOCK_IN" && movement.quantityDelta <= 0) ||
      (movement.type === "STOCK_OUT" && movement.quantityDelta >= 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["movement", "quantityDelta"],
        message: "Invalid stock movement direction",
      });
    }
  });

// ================================
// INVENTORY DETAILS RESPONSE
// ================================

export const inventoryDetailsSchema = z
  .object({
    record: inventoryRecordSchema,
    movements: stockMovementsResponseSchema,
  })
  .superRefine((details, ctx) => {
    details.movements.forEach((movement, index) => {
      if (movement.inventoryId !== details.record.id) {
        ctx.addIssue({
          code: "custom",
          path: ["movements", index, "inventoryId"],
          message: "Stock movement belongs to another inventory record",
        });
      }
    });
  });
