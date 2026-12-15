import { NextResponse } from "next/server";

import { ZodError } from "zod";

import { getSessionToken } from "@/lib/server/session";

import {
  DashboardBackendError,
  getDashboardOverview,
} from "@/features/dashboard/server/dashboard.service";

// ================================
// RESPONSE HELPER
// ================================

function dashboardResponse(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store",
    },
  });
}

// ================================
// GET DASHBOARD OVERVIEW
// ================================

export async function GET() {
  try {
    const accessToken = await getSessionToken();

    if (!accessToken) {
      return dashboardResponse(
        {
          message: "Authentication required",
        },
        401,
      );
    }

    const overview = await getDashboardOverview(accessToken);

    return dashboardResponse(overview);
  } catch (error) {
    // BACKEND AUTHENTICATION / AUTHORIZATION

    if (error instanceof DashboardBackendError) {
      if (error.status === 401) {
        return dashboardResponse(
          {
            message: "Your session has expired",
          },
          401,
        );
      }

      if (error.status === 403) {
        return dashboardResponse(
          {
            message: "Access denied",
          },
          403,
        );
      }

      console.error("[Dashboard API] Backend request failed", {
        endpoint: error.endpoint,
        status: error.status,
      });

      return dashboardResponse(
        {
          message: "Unable to retrieve dashboard data",
        },
        502,
      );
    }

    // RESPONSE VALIDATION ERROR

    if (error instanceof ZodError) {
      console.error(
        "[Dashboard API] Invalid backend response",
        error.issues.map((issue) => ({
          path: issue.path.join("."),
          code: issue.code,
        })),
      );

      return dashboardResponse(
        {
          message: "Invalid dashboard data received",
        },
        502,
      );
    }

    // UNEXPECTED ERROR

    console.error(
      "[Dashboard API] Unexpected error",
      error instanceof Error ? error.name : "Unknown error",
    );

    return dashboardResponse(
      {
        message: "Dashboard service unavailable",
      },
      503,
    );
  }
}
