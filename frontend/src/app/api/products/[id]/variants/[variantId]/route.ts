import { handleVariantMutation } from "@/features/products/server/variant-mutation-handler";

import { updateVariantRequestSchema } from "@/features/products/forms/update-variant.schema";

import { updateVariantOnBackend } from "@/features/products/server/products.service";

// ================================
// UPDATE PRODUCT VARIANT
// ================================

export async function PATCH(
  request: Request,

  context: {
    params: Promise<{
      id: string;
      variantId: string;
    }>;
  },
) {
  return handleVariantMutation(request, context, {
    schema: updateVariantRequestSchema,

    execute: updateVariantOnBackend,
  });
}
