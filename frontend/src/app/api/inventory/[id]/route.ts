import { NextResponse } from "next/server";

import { z } from "zod";

import { getSessionToken } from "@/lib/server/session";

import { verifySession } from "@/lib/server/auth";

import {
  getCompleteInventoryDetails,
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
// RESPONSE HELPER
// ================================

function respond(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,

    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

// ================================
// GET INVENTORY DETAILS
// ================================

export async function GET(_request: Request, context: RouteContext) {
  try {
    // ================================
    // AUTHENTICATION
    // ================================

    const accessToken = await getSessionToken();

    if (!accessToken) {
      return respond(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    const user = await verifySession();

    if (!user) {
      return respond(
        {
          message: "Invalid or expired session",
        },
        401,
      );
    }

    // ================================
    // AUTHORIZATION
    // ================================

    if (!["OWNER", "STAFF"].includes(user.role)) {
      return respond(
        {
          message: "Access denied",
        },
        403,
      );
    }

    // ================================
    // VALIDATE INVENTORY ID
    // ================================

    const { id } = await context.params;

    const parsedId = z.uuid().safeParse(id);

    if (!parsedId.success) {
      return respond(
        {
          message: "Invalid inventory ID",
        },
        400,
      );
    }

    // ================================
    // FETCH VALIDATED DATA
    // ================================

    const details = await getCompleteInventoryDetails(
      accessToken,
      parsedId.data,
    );

    return respond(details);
  } catch (error) {
    // ================================
    // BACKEND ERRORS
    // ================================

    if (error instanceof InventoryBackendError) {
      switch (error.status) {
        case 401:
          return respond({ message: "Session expired" }, 401);

        case 403:
          return respond({ message: "Access denied" }, 403);

        case 404:
          return respond(
            {
              message: "Inventory record not found",
            },
            404,
          );

        case 429:
          return respond(
            {
              message: "Too many requests. Try again later.",
            },
            429,
          );

        default:
          return respond(
            {
              message: "Unable to retrieve inventory details",
            },
            502,
          );
      }
    }

    // ================================
    // RESPONSE VALIDATION ERRORS
    // ================================

    if (error instanceof z.ZodError || error instanceof SyntaxError) {
      console.error("[INVENTORY DETAILS] Invalid backend response");

      return respond(
        {
          message: "Invalid inventory details response",
        },
        502,
      );
    }

    // ================================
    // TIMEOUT
    // ================================

    if (error instanceof Error && error.name === "TimeoutError") {
      return respond(
        {
          message: "Inventory details request timed out",
        },
        504,
      );
    }

    // ================================
    // SERVICE UNAVAILABLE
    // ================================

    console.error("[INVENTORY DETAILS] Request failed");

    return respond(
      {
        message: "Inventory service is unavailable",
      },
      503,
    );
  }
}
