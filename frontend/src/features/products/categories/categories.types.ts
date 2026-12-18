import type { z } from "zod";

import type {
  createCategoryRequestSchema,
  updateCategoryRequestSchema,
  categoryFormSchema,
  categoryMutationResponseSchema,
  categoryListResponseSchema,
} from "./categories.schemas";

// ================================
// EXISTING CATEGORY TYPE
// ================================

export type { Category } from "../types/products.types";

// ================================
// REQUEST TYPES
// ================================

export type CreateCategoryRequest = z.infer<typeof createCategoryRequestSchema>;

export type UpdateCategoryRequest = z.infer<typeof updateCategoryRequestSchema>;

// ================================
// FORM VALUES
// ================================

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// ================================
// RESPONSE TYPES
// ================================

export type CategoryMutationResponse = z.infer<
  typeof categoryMutationResponseSchema
>;

export type CategoryListResponse = z.infer<typeof categoryListResponseSchema>;

// ================================
// CATEGORY STATISTICS
// ================================

export interface CategoryStatistics {
  totalCategories: number;

  assignedProducts: number;

  emptyCategories: number;
}

// ================================
// CATEGORY SORTING
// ================================

export type CategorySortOption =
  | "NAME_ASC"
  | "NAME_DESC"
  | "PRODUCTS_ASC"
  | "PRODUCTS_DESC"
  | "NEWEST"
  | "OLDEST";
