import { z } from "zod";

import { categorySchema, categoriesResponseSchema } from "../products.schemas";

// ================================
// CATEGORY NAME
// ================================

export const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Category name is required")
  .max(100, "Category name cannot exceed 100 characters")
  .regex(
    /[a-zA-Z0-9]/,
    "Category name must contain at least one English letter or number",
  );

// ================================
// CATEGORY DESCRIPTION
// ================================

export const categoryDescriptionSchema = z
  .string()
  .trim()
  .max(500, "Description cannot exceed 500 characters");

// ================================
// CREATE CATEGORY REQUEST
// ================================

export const createCategoryRequestSchema = z.strictObject({
  name: categoryNameSchema,

  description: categoryDescriptionSchema.nullable().optional(),
});

// ================================
// UPDATE CATEGORY REQUEST
// ================================

export const updateCategoryRequestSchema = z
  .strictObject({
    name: categoryNameSchema.optional(),

    description: categoryDescriptionSchema.nullable().optional(),
  })
  .refine(
    (values) => values.name !== undefined || values.description !== undefined,
    {
      message: "At least one update field is required",
    },
  );

// ================================
// CATEGORY FORM
// ================================

export const categoryFormSchema = z.object({
  name: categoryNameSchema,

  description: categoryDescriptionSchema,
});

// ================================
// CATEGORY RESPONSE SCHEMAS
// ================================

export const categoryMutationResponseSchema = categorySchema;

export const categoryListResponseSchema = categoriesResponseSchema;

// ================================
// DEFAULT FORM VALUES
// ================================

export const CATEGORY_FORM_DEFAULT_VALUES = {
  name: "",
  description: "",
} satisfies z.infer<typeof categoryFormSchema>;
