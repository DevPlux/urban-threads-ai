import { updateCategoryRequestSchema } from "@/features/products/categories/categories.schemas";

import { updateCategoryOnBackend } from "@/features/products/categories/server/categories.service";

import { handleCategoryMutation } from "@/features/products/categories/server/category-mutation-handler";

// ================================
// ROUTE CONTEXT
// ================================

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ================================
// UPDATE CATEGORY
// ================================

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;

  return handleCategoryMutation(request, {
    schema: updateCategoryRequestSchema,

    successStatus: 200,

    categoryId: id,

    execute: (accessToken, payload) =>
      updateCategoryOnBackend(accessToken, id, payload),
  });
}
