import { handleVariantMutation } from "@/features/products/server/variant-mutation-handler";

import { updateVariantStatusRequestSchema } from "@/features/products/forms/update-variant.schema";

import { updateVariantStatusOnBackend } from "@/features/products/server/products.service";

// ================================
// UPDATE VARIANT STATUS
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
    schema: updateVariantStatusRequestSchema,

    execute: updateVariantStatusOnBackend,
  });
}
