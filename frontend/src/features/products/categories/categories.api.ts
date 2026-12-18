import { z } from "zod";

import {
  categoryListResponseSchema,
  categoryMutationResponseSchema,
  createCategoryRequestSchema,
  updateCategoryRequestSchema,
} from "./categories.schemas";

import type {
  Category,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from "./categories.types";

// ================================
// CATEGORY API ERROR
// ================================

export class CategoriesApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);

    this.name = "CategoriesApiError";
  }
}

// ================================
// ERROR RESPONSE SCHEMA
// ================================

const errorResponseSchema = z.object({
  message: z.string().optional(),
});

// ================================
// SHARED API REQUEST
// ================================

async function categoryRequest<T>(
  endpoint: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  const timeoutSignal = AbortSignal.timeout(45000);

  const externalSignal = options.signal;

  const signal = externalSignal
    ? AbortSignal.any([externalSignal, timeoutSignal])
    : timeoutSignal;

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const isMutation = options.method === "POST" || options.method === "PATCH";

  try {
    const response = await fetch(endpoint, {
      ...options,

      headers,

      credentials: "same-origin",

      cache: "no-store",

      signal,
    });

    const data: unknown = await response.json().catch(() => null);

    // ERROR RESPONSE

    if (!response.ok) {
      const error = errorResponseSchema.safeParse(data);

      throw new CategoriesApiError(
        error.success
          ? error.data.message || "Category request failed"
          : "Category request failed",

        response.status,
      );
    }

    // SUCCESS RESPONSE VALIDATION

    const result = schema.safeParse(data);

    if (!result.success) {
      throw new CategoriesApiError(
        isMutation
          ? "The operation may have succeeded. Refresh categories before retrying."
          : "Invalid category response",

        502,
      );
    }

    return result.data;
  } catch (error) {
    if (error instanceof CategoriesApiError) {
      throw error;
    }

    // PRESERVE QUERY CANCELLATION

    if (externalSignal?.aborted) {
      throw error;
    }

    // REQUEST TIMEOUT

    if (timeoutSignal.aborted) {
      throw new CategoriesApiError(
        isMutation
          ? "Request timed out. Refresh categories before retrying."
          : "Category request timed out",

        504,
      );
    }

    // CONNECTION ERROR

    throw new CategoriesApiError(
      isMutation
        ? "Unable to confirm the operation. Refresh categories before retrying."
        : "Unable to connect to the category service",

      503,
    );
  }
}

// ================================
// GET ALL CATEGORIES
// ================================

export async function fetchCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  return categoryRequest("/api/categories", categoryListResponseSchema, {
    method: "GET",
    signal,
  });
}

// ================================
// CREATE CATEGORY
// ================================

export async function createCategory(
  payload: CreateCategoryRequest,
): Promise<Category> {
  const result = createCategoryRequestSchema.safeParse(payload);

  if (!result.success) {
    throw new CategoriesApiError(
      result.error.issues.map((issue) => issue.message).join("; "),
      400,
    );
  }

  return categoryRequest("/api/categories", categoryMutationResponseSchema, {
    method: "POST",

    body: JSON.stringify(result.data),
  });
}

// ================================
// UPDATE CATEGORY
// ================================

export async function updateCategory(
  categoryId: string,
  payload: UpdateCategoryRequest,
): Promise<Category> {
  if (!z.uuid().safeParse(categoryId).success) {
    throw new CategoriesApiError("Invalid category ID", 400);
  }

  const result = updateCategoryRequestSchema.safeParse(payload);

  if (!result.success) {
    throw new CategoriesApiError(
      result.error.issues.map((issue) => issue.message).join("; "),
      400,
    );
  }

  return categoryRequest(
    `/api/categories/${encodeURIComponent(categoryId)}`,

    categoryMutationResponseSchema,

    {
      method: "PATCH",

      body: JSON.stringify(result.data),
    },
  );
}
