import { NextResponse } from "next/server";

import { z } from "zod";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import { validateRequestOrigin, csrfErrorResponse } from "@/lib/server/csrf";

import { createVariantRequestSchema } from "@/features/products/forms/create-variant.schema";

import { createVariantResponseSchema } from "@/features/products/products.schemas";

import { createVariantOnBackend } from "@/features/products/server/products.service";

// ================================
// RESPONSE HELPER
// ================================

function variantResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

// ================================
// BACKEND ERROR SCHEMA
// ================================

const backendErrorSchema = z.object({
  message: z.union([z.string(), z.array(z.string())]),
});

// ================================
// CREATE PRODUCT VARIANT
// ================================

export async function POST(
  request: Request,

  context: {
    params: Promise<{ id: string }>;
  },
) {
  // ================================
  // CSRF PROTECTION
  // ================================

  if (!validateRequestOrigin(request)) {
    return csrfErrorResponse();
  }

  // ================================
  // CONTENT TYPE VALIDATION
  // ================================

  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
    return variantResponse(
      {
        message: "Content type must be application/json",
      },
      415,
    );
  }

  let mutationDispatched = false;

  try {
    // ================================
    // AUTHENTICATION
    // ================================

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return variantResponse({ message: "Authentication required" }, 401);
    }

    const user = await verifySession();

    if (!user) {
      return variantResponse({ message: "Invalid or expired session" }, 401);
    }

    // ================================
    // AUTHORIZATION
    // ================================

    if (user.role !== "OWNER") {
      return variantResponse(
        {
          message: "You do not have permission to create variants",
        },
        403,
      );
    }

    // ================================
    // PRODUCT ID VALIDATION
    // ================================

    const { id } = await context.params;

    const productIdValidation = z.uuid().safeParse(id);

    if (!productIdValidation.success) {
      return variantResponse({ message: "Invalid product ID" }, 400);
    }

    // ================================
    // REQUEST BODY
    // ================================

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return variantResponse({ message: "Invalid JSON request body" }, 400);
    }

    // ================================
    // PAYLOAD VALIDATION
    // ================================

    const validation = createVariantRequestSchema.safeParse(body);

    if (!validation.success) {
      return variantResponse(
        {
          message:
            validation.error.issues[0]?.message ??
            "Invalid variant information",

          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        400,
      );
    }

    // ================================
    // BACKEND REQUEST
    // ================================

    mutationDispatched = true;

    const response = await createVariantOnBackend(
      accessToken,
      productIdValidation.data,
      validation.data,
    );

    const data: unknown = await response.json().catch(() => null);

    // ================================
    // BACKEND ERROR HANDLING
    // ================================

    if (!response.ok) {
      const parsedError = backendErrorSchema.safeParse(data);

      const backendMessage = parsedError.success
        ? Array.isArray(parsedError.data.message)
          ? parsedError.data.message.join(". ")
          : parsedError.data.message
        : null;

      switch (response.status) {
        case 400:
          return variantResponse(
            {
              message: backendMessage ?? "Invalid variant information",
            },
            400,
          );

        case 401:
          return variantResponse({ message: "Session expired" }, 401);

        case 403:
          return variantResponse({ message: "Access denied" }, 403);

        case 404:
          return variantResponse({ message: "Product not found" }, 404);

        case 409:
          return variantResponse(
            {
              message:
                backendMessage ??
                "Variant already exists or a conflict occurred",
            },
            409,
          );

        case 429:
          return variantResponse({ message: "Too many requests" }, 429);

        default:
          return variantResponse(
            {
              message:
                "Variant creation could not be confirmed. Refresh the product before trying again.",
            },
            502,
          );
      }
    }

    // ================================
    // RESPONSE VALIDATION
    // ================================

    const result = createVariantResponseSchema.safeParse(data);

    if (!result.success) {
      console.error(
        "[Create Variant] Invalid backend response",
        result.error.issues,
      );

      return variantResponse(
        {
          message:
            "Variant creation could not be confirmed. Refresh the product before trying again.",
        },
        502,
      );
    }

    // ================================
    // RESPONSE CONSISTENCY
    // ================================

    if (
      result.data.variant.productId !== productIdValidation.data ||
      result.data.inventory.variantId !== result.data.variant.id
    ) {
      console.error("[Create Variant] Response relationship mismatch");

      return variantResponse(
        {
          message:
            "Variant creation could not be confirmed. Refresh the product before trying again.",
        },
        502,
      );
    }

    // ================================
    // SUCCESS RESPONSE
    // ================================

    return variantResponse(result.data, 201);
  } catch (error) {
    console.error(
      "[Create Variant]",
      error instanceof Error ? error.name : "Unknown error",
    );

    return variantResponse(
      {
        message: mutationDispatched
          ? "Variant creation could not be confirmed. Refresh the product before trying again."
          : "Variant creation service is unavailable",
      },
      503,
    );
  }
}
