import { NextResponse } from "next/server";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import {
  CategoriesBackendError,
  getCategoriesFromBackend,
  createCategoryOnBackend,
} from "@/features/products/categories/server/categories.service";

import { handleCategoryMutation } from "@/features/products/categories/server/category-mutation-handler";

import { createCategoryRequestSchema } from "@/features/products/categories/categories.schemas";

// ================================
// RESPONSE HELPER
// ================================

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { message },
    {
      status,

      headers: {
        "Cache-Control": "private, no-store",
      },
    },
  );
}

// ================================
// GET ALL CATEGORIES
// ================================

export async function GET() {
  try {
    const accessToken = await getSessionToken();

    if (!accessToken) {
      return errorResponse("Authentication required", 401);
    }

    const user = await verifySession();

    if (!user) {
      return errorResponse("Authentication required", 401);
    }

    if (user.role !== "OWNER" && user.role !== "STAFF") {
      return errorResponse("Access denied", 403);
    }

    const categories = await getCategoriesFromBackend(accessToken);

    return NextResponse.json(categories, {
      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof CategoriesBackendError) {
      if ([401, 403, 429].includes(error.status)) {
        return errorResponse(error.message, error.status);
      }

      return errorResponse("Unable to retrieve categories from backend", 502);
    }

    return errorResponse("Category service is temporarily unavailable", 503);
  }
}

// ================================
// CREATE CATEGORY
// ================================

export async function POST(request: Request) {
  return handleCategoryMutation(request, {
    schema: createCategoryRequestSchema,

    successStatus: 201,

    execute: createCategoryOnBackend,
  });
}
