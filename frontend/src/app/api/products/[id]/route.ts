import { NextResponse } from "next/server";

import { z } from "zod";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import { validateRequestOrigin, csrfErrorResponse } from "@/lib/server/csrf";

import { updateProductRequestSchema } from "@/features/products/forms/update-product.schema";

import { productSchema } from "@/features/products/products.schemas";

import {
  getProductDetails,
  ProductsBackendError,
  updateProductOnBackend,
} from "@/features/products/server/products.service";

// ================================
// ROUTE CONTEXT
// ================================

interface ProductRouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ================================
// RESPONSE HELPER
// ================================

function productResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

// ================================
// PRODUCT ID VALIDATION
// ================================

const productIdSchema = z.uuid();

// ================================
// UPDATE PRODUCT
// ================================

export async function PATCH(request: Request, context: ProductRouteContext) {
  // ================================
  // CSRF PROTECTION
  // ================================

  if (!validateRequestOrigin(request)) {
    return csrfErrorResponse();
  }

  // ================================
  // CONTENT TYPE VALIDATION
  // ================================

  const contentType = request.headers.get("content-type");

  if (contentType?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return productResponse(
      {
        message: "Content-Type must be application/json",
      },
      415,
    );
  }

  try {
    // ================================
    // SESSION VALIDATION
    // ================================

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return productResponse(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    const user = await verifySession();

    if (!user) {
      return productResponse(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    // ================================
    // OWNER AUTHORIZATION
    // ================================

    if (user.role !== "OWNER") {
      return productResponse(
        {
          message: "You do not have permission to update products",
        },
        403,
      );
    }

    // ================================
    // VALIDATE PRODUCT ID
    // ================================

    const { id } = await context.params;

    const productId = productIdSchema.safeParse(id);

    if (!productId.success) {
      return productResponse(
        {
          message: "Invalid product ID",
        },
        400,
      );
    }

    // ================================
    // PARSE REQUEST BODY
    // ================================

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return productResponse(
        {
          message: "Invalid JSON request body",
        },
        400,
      );
    }

    // ================================
    // VALIDATE UPDATE PAYLOAD
    // ================================

    const validation = updateProductRequestSchema.safeParse(body);

    if (!validation.success) {
      return productResponse(
        {
          message: "Please correct the invalid product fields",

          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        400,
      );
    }

    // ================================
    // FORWARD TO BACKEND
    // ================================

    const response = await updateProductOnBackend(
      accessToken,
      productId.data,
      validation.data,
    );

    // ================================
    // BACKEND ERROR HANDLING
    // ================================

    if (!response.ok) {
      switch (response.status) {
        case 400:
          return productResponse(
            {
              message: "The backend rejected the product details",
            },
            400,
          );

        case 401:
          return productResponse(
            {
              message: "Your session has expired",
            },
            401,
          );

        case 403:
          return productResponse(
            {
              message: "You do not have permission to update products",
            },
            403,
          );

        case 404:
          return productResponse(
            {
              message: "Product or selected category was not found",
            },
            404,
          );

        case 409:
          return productResponse(
            {
              message:
                "A product with this name already exists or a concurrent modification occurred",
            },
            409,
          );

        case 429:
          return productResponse(
            {
              message: "Too many requests. Please try again later.",
            },
            429,
          );

        default:
          console.error("[Products] Backend update failed:", response.status);

          return productResponse(
            {
              message:
                "Unable to confirm product update. Refresh the catalogue before trying again.",
            },
            502,
          );
      }
    }

    // ================================
    // VALIDATE BACKEND RESPONSE
    // ================================

    const data: unknown = await response.json();

    const result = productSchema.safeParse(data);

    if (!result.success || result.data.id !== productId.data) {
      console.error("[Products] Invalid update response");

      return productResponse(
        {
          message:
            "Unable to confirm product update. Refresh the catalogue before trying again.",
        },
        502,
      );
    }

    // ================================
    // SUCCESS RESPONSE
    // ================================

    return productResponse({
      message: "Product updated successfully",

      product: result.data,
    });
  } catch (error) {
    console.error(
      "[Products] Update request failed:",
      error instanceof Error ? error.name : "Unknown error",
    );

    return productResponse(
      {
        message:
          "Unable to confirm product update. Refresh the catalogue before trying again.",
      },
      503,
    );
  }
}

// ================================
// GET PRODUCT DETAILS
// ================================

export async function GET(
  _request: Request,
  context: {
    params: Promise<{ id: string }>;
  },
) {
  function detailsResponse(data: unknown, status = 200) {
    return NextResponse.json(data, {
      status,

      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  }

  try {
    // ================================
    // AUTHENTICATION
    // ================================

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return detailsResponse({ message: "Authentication required" }, 401);
    }

    const user = await verifySession();

    if (!user) {
      return detailsResponse({ message: "Invalid or expired session" }, 401);
    }

    // ================================
    // AUTHORIZATION
    // ================================

    if (user.role !== "OWNER" && user.role !== "STAFF") {
      return detailsResponse({ message: "Access denied" }, 403);
    }

    // ================================
    // PRODUCT ID VALIDATION
    // ================================

    const { id } = await context.params;

    const validation = z.uuid().safeParse(id);

    if (!validation.success) {
      return detailsResponse({ message: "Invalid product ID" }, 400);
    }

    // ================================
    // RETRIEVE PRODUCT DETAILS
    // ================================

    const product = await getProductDetails(
      accessToken,
      user.role,
      validation.data,
    );

    return detailsResponse(product);
  } catch (error) {
    // ================================
    // BACKEND HTTP ERRORS
    // ================================

    if (error instanceof ProductsBackendError) {
      switch (error.status) {
        case 400:
          return detailsResponse({ message: "Invalid product request" }, 400);

        case 401:
          return detailsResponse({ message: "Session expired" }, 401);

        case 403:
          return detailsResponse({ message: "Access denied" }, 403);

        case 404:
          return detailsResponse({ message: "Product not found" }, 404);

        case 429:
          return detailsResponse({ message: "Too many requests" }, 429);

        default:
          return detailsResponse(
            {
              message: "Unable to retrieve product details",
            },
            502,
          );
      }
    }

    // ================================
    // RESPONSE VALIDATION ERRORS
    // ================================

    if (error instanceof z.ZodError) {
      console.error("[Product Details] Invalid backend response", error.issues);

      return detailsResponse(
        {
          message: "Invalid product details response",
        },
        502,
      );
    }

    // ================================
    // UNEXPECTED ERRORS
    // ================================

    console.error(
      "[Product Details]",
      error instanceof Error ? error.name : "Unknown error",
    );

    return detailsResponse(
      {
        message: "Product details service is unavailable",
      },
      503,
    );
  }
}
