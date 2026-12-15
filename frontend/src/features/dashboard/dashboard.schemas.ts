import { z } from "zod";

// ================================
// COMMON SCHEMAS
// ================================

const nonNegativeInteger = z.number().int().nonnegative();

const timestampSchema = z.iso.datetime();

const priceSchema = z.string().regex(/^\d+(\.\d{1,2})?$/);

export const clothingSizeSchema = z.enum(["XS", "S", "M", "L", "XL", "XXL"]);

export const productStatusSchema = z.enum(["ACTIVE", "INACTIVE", "ARCHIVED"]);

export const stockStatusSchema = z.enum([
  "AVAILABLE",
  "LOW_STOCK",
  "OUT_OF_STOCK",
  "UNKNOWN",
]);

// ================================
// INVENTORY SUMMARY
// ================================

export const inventorySummarySchema = z.object({
  totalInventoryRecords: nonNegativeInteger,
  activeVariants: nonNegativeInteger,
  totalQuantity: nonNegativeInteger,
  totalReserved: nonNegativeInteger,
  totalAvailable: nonNegativeInteger,
  availableVariants: nonNegativeInteger,
  lowStockVariants: nonNegativeInteger,
  outOfStockVariants: nonNegativeInteger,
  generatedAt: timestampSchema,
});

// ================================
// PRODUCT CATEGORY
// ================================

export const productCategorySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
});

// ================================
// PRODUCT VARIANT
// ================================

export const productVariantSchema = z.object({
  id: z.uuid(),
  sku: z.string(),
  color: z.string(),
  size: clothingSizeSchema,
  price: priceSchema,
  availableStock: nonNegativeInteger.nullable(),
  stockStatus: stockStatusSchema,
});

// ================================
// PRODUCT
// ================================

export const dashboardProductSchema = z.object({
  id: z.uuid(),
  productCode: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string(),
  material: z.string().nullable(),
  imageUrl: z.string().nullable(),
  basePrice: priceSchema,
  currency: z.literal("LKR"),
  status: productStatusSchema,
  category: productCategorySchema,
  variants: z.array(productVariantSchema),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

// ================================
// CATEGORY
// ================================

export const dashboardCategorySchema = z.object({
  id: z.uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,

  _count: z.object({
    products: nonNegativeInteger,
  }),
});

// ================================
// INVENTORY RECORD
// ================================

export const dashboardInventorySchema = z.object({
  id: z.uuid(),
  productId: z.uuid(),
  productCode: z.string(),
  productName: z.string(),
  category: z.string(),
  productStatus: productStatusSchema,
  variantId: z.uuid(),
  sku: z.string(),
  color: z.string(),
  size: clothingSizeSchema,
  isActive: z.boolean(),
  price: priceSchema,
  currency: z.literal("LKR"),
  quantity: nonNegativeInteger,
  reservedStock: nonNegativeInteger,
  availableStock: nonNegativeInteger,
  lowStockLevel: nonNegativeInteger,
  stockStatus: stockStatusSchema,
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});

// ================================
// NORMALIZED DASHBOARD RESPONSE
// ================================

export const dashboardOverviewSchema = z.object({
  inventorySummary: inventorySummarySchema,
  products: z.array(dashboardProductSchema),
  categories: z.array(dashboardCategorySchema),
  lowStock: z.array(dashboardInventorySchema),
});
