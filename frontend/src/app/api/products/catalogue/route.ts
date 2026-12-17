import { NextResponse } from "next/server";

import { ZodError } from "zod";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import {
  getProductCatalogue,
  ProductsBackendError,
} from "@/features/products/server/products.service";

// ================================
// RESPONSE HELPER
// ================================

function catalogueResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

// ================================
// GET PRODUCT CATALOGUE
// ================================

export async function GET() {
  try {
    const accessToken = await getSessionToken();

    if (!accessToken) {
      return catalogueResponse(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    const user = await verifySession();

    if (!user) {
      return catalogueResponse(
        {
          message: "Invalid or expired session",
        },
        401,
      );
    }

    const catalogue = await getProductCatalogue(accessToken, user.role);

    return catalogueResponse(catalogue);
  } catch (error) {
    // ================================
    // BACKEND ERRORS
    // ================================

    if (error instanceof ProductsBackendError) {
      if (error.status === 401) {
        return catalogueResponse(
          {
            message: "Invalid or expired session",
          },
          401,
        );
      }

      if (error.status === 403) {
        return catalogueResponse(
          {
            message: "Access denied",
          },
          403,
        );
      }

      console.error("[Products API] Backend request failed", {
        endpoint: error.endpoint,
        status: error.status,
      });

      return catalogueResponse(
        {
          message: "Unable to retrieve product catalogue",
        },
        502,
      );
    }

    // ================================
    // VALIDATION ERRORS
    // ================================

    if (error instanceof ZodError) {
      console.error(
        "[Products API] Invalid backend response",
        error.issues.map((issue) => ({
          path: issue.path,
          code: issue.code,
        })),
      );

      return catalogueResponse(
        {
          message: "Invalid product catalogue response",
        },
        502,
      );
    }

    // ================================
    // UNEXPECTED ERRORS
    // ================================

    console.error(
      "[Products API] Unexpected error",
      error instanceof Error ? error.name : "Unknown error",
    );

    return catalogueResponse(
      {
        message: "Product service temporarily unavailable",
      },
      503,
    );
  }
}
