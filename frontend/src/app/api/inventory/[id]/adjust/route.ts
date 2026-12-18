import { NextResponse } from "next/server";

import { z } from "zod";

import { verifySession } from "@/lib/server/auth";

import { getSessionToken } from "@/lib/server/session";

import { validateRequestOrigin, csrfErrorResponse } from "@/lib/server/csrf";

import { hasPermission, PERMISSIONS } from "@/config/permissions";

import { stockAdjustmentRequestSchema } from "@/features/inventory/inventory.schemas";

import {
  adjustInventoryOnBackend,
  InventoryBackendError,
} from "@/features/inventory/server/inventory.service";

// ================================
// ROUTE CONTEXT
// ================================

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// ================================
// ERROR RESPONSE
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
// PATCH INVENTORY STOCK
// ================================

export async function PATCH(request: Request, context: RouteContext) {
  // ================================
  // CSRF PROTECTION
  // ================================

  if (!validateRequestOrigin(request)) {
    return csrfErrorResponse();
  }

  try {
    // ================================
    // AUTHENTICATION
    // ================================

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return errorResponse("Authentication required", 401);
    }

    const user = await verifySession();

    if (!user) {
      return errorResponse("Your session has expired", 401);
    }

    // ================================
    // AUTHORIZATION
    // ================================

    if (
      user.role !== "OWNER" ||
      !hasPermission(user.role, PERMISSIONS.INVENTORY_MANAGE)
    ) {
      return errorResponse("You do not have permission to adjust stock", 403);
    }

    // ================================
    // INVENTORY ID VALIDATION
    // ================================

    const { id } = await context.params;

    const idResult = z.uuid().safeParse(id);

    if (!idResult.success) {
      return errorResponse("Invalid inventory record ID", 400);
    }

    // ================================
    // REQUEST BODY VALIDATION
    // ================================

    const body: unknown = await request.json().catch(() => null);

    const result = stockAdjustmentRequestSchema.safeParse(body);

    if (!result.success) {
      return errorResponse(
        result.error.issues[0]?.message ?? "Invalid stock adjustment request",
        400,
      );
    }

    // ================================
    // EXECUTE STOCK ADJUSTMENT
    // ================================

    const adjustment = await adjustInventoryOnBackend(
      accessToken,
      idResult.data,
      result.data,
    );

    // ================================
    // SUCCESS RESPONSE
    // ================================

    return NextResponse.json(adjustment, {
      status: 200,

      headers: {
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    // ================================
    // CONTROLLED BACKEND ERRORS
    // ================================

    if (error instanceof InventoryBackendError) {
      if ([400, 401, 403, 404, 409, 429].includes(error.status)) {
        const message =
          error.status === 401
            ? "Your session has expired"
            : error.status === 403
              ? "Stock adjustment is not permitted"
              : error.status === 429
                ? "Too many requests. Please wait before trying again."
                : error.message;

        return errorResponse(message, error.status);
      }

      return errorResponse(
        "Unable to confirm the stock adjustment. Refresh inventory and review stock movements before retrying.",
        502,
      );
    }

    // ================================
    // UNEXPECTED ERRORS
    // ================================

    console.error(
      "[INVENTORY_ADJUSTMENT]",
      error instanceof Error ? error.name : "Unknown error",
    );

    return errorResponse(
      "Unable to confirm the stock adjustment. Refresh inventory and review stock movements before retrying.",
      503,
    );
  }
}
