import { NextResponse } from "next/server";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import { validateRequestOrigin, csrfErrorResponse } from "@/lib/server/csrf";

import { createProductRequestSchema } from "@/features/products/forms/create-product.schema";

import { createProductOnBackend } from "@/features/products/server/products.service";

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
// POST /api/products
// ================================

export async function POST(request: Request) {
  try {
    // 01. CSRF protection

    if (!validateRequestOrigin(request)) {
      return csrfErrorResponse();
    }

    // 02. Validate content type

    const contentType = request.headers
      .get("content-type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();

    if (contentType !== "application/json") {
      return productResponse(
        {
          message: "Unsupported content type",
        },
        415,
      );
    }

    // 03. Retrieve session

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return productResponse(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    // 04. Verify authenticated user

    const user = await verifySession();

    if (!user) {
      return productResponse(
        {
          message: "Invalid or expired session",
        },
        401,
      );
    }

    // 05. Verify OWNER permission

    if (user.role !== "OWNER") {
      return productResponse(
        {
          message: "You do not have permission to create products",
        },
        403,
      );
    }

    // 06. Parse request body

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return productResponse(
        {
          message: "Invalid request body",
        },
        400,
      );
    }

    // 07. Validate request payload

    const result = createProductRequestSchema.safeParse(body);

    if (!result.success) {
      return productResponse(
        {
          message: "Please correct the invalid product fields",

          errors: result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        400,
      );
    }

    // 08. Forward to NestJS

    const response = await createProductOnBackend(accessToken, result.data);

    // 09. Handle backend errors

    if (response.status === 401) {
      return productResponse(
        {
          message: "Invalid or expired session",
        },
        401,
      );
    }

    if (response.status === 403) {
      return productResponse(
        {
          message: "Access denied",
        },
        403,
      );
    }

    if (response.status === 409) {
      return productResponse(
        {
          message:
            "A product with conflicting details already exists. Check the product code and name.",
        },
        409,
      );
    }

    if (response.status === 404) {
      return productResponse(
        {
          message: "The selected category could not be found",
        },
        404,
      );
    }

    if (response.status === 400) {
      return productResponse(
        {
          message:
            "The backend rejected the product details. Please check your inputs.",
        },
        400,
      );
    }

    if (response.status === 429) {
      return productResponse(
        {
          message: "Too many requests. Please try again later.",
        },
        429,
      );
    }

    if (!response.ok) {
      console.error("[Products API] Creation failed", {
        status: response.status,
      });

      return productResponse(
        {
          message:
            "Unable to confirm product creation. Refresh the catalogue before trying again.",
        },
        502,
      );
    }

    // 10. Return normalized success response

    return productResponse(
      {
        message: "Product created successfully",
      },
      201,
    );
  } catch (error) {
    console.error(
      "[Products API] Unexpected creation error",
      error instanceof Error ? error.name : "Unknown error",
    );

    return productResponse(
      {
        message:
          "Unable to confirm product creation. Refresh the catalogue before trying again.",
      },
      503,
    );
  }
}
