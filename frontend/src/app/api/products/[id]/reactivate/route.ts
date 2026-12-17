import { handleProductLifecycle } from "@/features/products/server/product-lifecycle-handler";

// ================================
// REACTIVATE PRODUCT ROUTE
// ================================

export async function PATCH(
  request: Request,
  context: {
    params: Promise<{
      id: string;
    }>;
  },
) {
  return handleProductLifecycle(request, context, "REACTIVATE");
}
