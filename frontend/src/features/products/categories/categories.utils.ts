import {
  createCategoryRequestSchema,
  updateCategoryRequestSchema,
} from "./categories.schemas";

import type {
  Category,
  CategoryFormValues,
  CategoryStatistics,
  CategorySortOption,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "./categories.types";

// ================================
// CATEGORY SLUG PREVIEW
// ================================

export function generateCategorySlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ================================
// CATEGORY STATISTICS
// ================================

export function getCategoryStatistics(
  categories: Category[],
): CategoryStatistics {
  return {
    totalCategories: categories.length,

    assignedProducts: categories.reduce(
      (total, category) => total + category._count.products,
      0,
    ),

    emptyCategories: categories.filter(
      (category) => category._count.products === 0,
    ).length,
  };
}

// ================================
// DEFAULT EDIT FORM VALUES
// ================================

export function getCategoryFormValues(category: Category): CategoryFormValues {
  return {
    name: category.name,

    description: category.description ?? "",
  };
}

// ================================
// CREATE CATEGORY PAYLOAD
// ================================

export function toCreateCategoryRequest(
  values: CategoryFormValues,
): CreateCategoryRequest {
  return createCategoryRequestSchema.parse({
    name: values.name.trim(),

    description: values.description.trim() || null,
  });
}

// ================================
// UPDATE CATEGORY PAYLOAD
// ================================

export function toUpdateCategoryRequest(
  values: CategoryFormValues,
  originalCategory: Category,
): UpdateCategoryRequest | null {
  const payload: UpdateCategoryRequest = {};

  const nextName = values.name.trim();

  const nextDescription = values.description.trim() || null;

  const originalDescription = originalCategory.description?.trim() || null;

  if (nextName !== originalCategory.name) {
    payload.name = nextName;
  }

  if (nextDescription !== originalDescription) {
    payload.description = nextDescription;
  }

  if (Object.keys(payload).length === 0) {
    return null;
  }

  return updateCategoryRequestSchema.parse(payload);
}

// ================================
// DUPLICATE CATEGORY DETECTION
// ================================

export function hasDuplicateCategory(
  name: string,
  categories: Category[],
  excludeCategoryId?: string,
): boolean {
  const normalizedName = name.trim().toLowerCase();

  const slug = generateCategorySlug(name);

  return categories.some((category) => {
    if (category.id === excludeCategoryId) {
      return false;
    }

    return (
      category.name.trim().toLowerCase() === normalizedName ||
      category.slug === slug
    );
  });
}

// ================================
// FILTER AND SORT CATEGORIES
// ================================

export function filterAndSortCategories(
  categories: Category[],
  search: string,
  sort: CategorySortOption = "NAME_ASC",
): Category[] {
  const query = search.trim().toLowerCase();

  const filtered = categories.filter((category) => {
    if (!query) {
      return true;
    }

    const searchableValues = [
      category.name,
      category.slug,
      category.description ?? "",
    ];

    return searchableValues.some((value) =>
      value.toLowerCase().includes(query),
    );
  });

  return filtered.sort((a, b) => {
    switch (sort) {
      case "NAME_ASC":
        return a.name.localeCompare(b.name);

      case "NAME_DESC":
        return b.name.localeCompare(a.name);

      case "PRODUCTS_ASC":
        return a._count.products - b._count.products;

      case "PRODUCTS_DESC":
        return b._count.products - a._count.products;

      case "NEWEST":
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);

      case "OLDEST":
        return Date.parse(a.createdAt) - Date.parse(b.createdAt);

      default:
        return 0;
    }
  });
}
