import { NextResponse } from "next/server";

import { ZodError } from "zod";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import {
  getInventoryOverview,
  InventoryBackendError,
} from "@/features/inventory/server/inventory.service";

// ================================
// PRIVATE RESPONSE
// ================================

function inventoryResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

// ================================
// GET INVENTORY OVERVIEW
// ================================

export async function GET() {
  try {
    const accessToken = await getSessionToken();

    if (!accessToken) {
      return inventoryResponse(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    const user = await verifySession();

    if (!user) {
      return inventoryResponse(
        {
          message: "Invalid or expired session",
        },
        401,
      );
    }

    if (user.role !== "OWNER" && user.role !== "STAFF") {
      return inventoryResponse(
        {
          message: "Access denied",
        },
        403,
      );
    }

    const overview = await getInventoryOverview(accessToken);

    return inventoryResponse(overview);
  } catch (error) {
    // Backend authentication and authorization

    if (error instanceof InventoryBackendError) {
      if (error.status === 401 || error.status === 403) {
        return inventoryResponse(
          {
            message:
              error.status === 401
                ? "Authentication required"
                : "Access denied",
          },
          error.status,
        );
      }

      if (error.status === 429) {
        return inventoryResponse(
          {
            message: "Too many requests. Please try again shortly.",
          },
          429,
        );
      }

      return inventoryResponse(
        {
          message: "Unable to retrieve inventory information",
        },
        502,
      );
    }

    // Invalid backend response

    if (error instanceof ZodError || error instanceof SyntaxError) {
      return inventoryResponse(
        {
          message: "Invalid inventory response from backend",
        },
        502,
      );
    }

    // Connection timeout

    if (error instanceof Error && error.name === "TimeoutError") {
      return inventoryResponse(
        {
          message: "Inventory request timed out",
        },
        504,
      );
    }

    // Unexpected backend failure

    return inventoryResponse(
      {
        message: "Inventory service is temporarily unavailable",
      },
      503,
    );
  }
}
