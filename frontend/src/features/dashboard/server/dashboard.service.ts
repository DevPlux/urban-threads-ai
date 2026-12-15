import "server-only";

import { z } from "zod";

import { backendRequest } from "@/lib/server/backend-api";

import {
  inventorySummarySchema,
  dashboardProductSchema,
  dashboardCategorySchema,
  dashboardInventorySchema,
  dashboardOverviewSchema,
} from "../dashboard.schemas";

import type { DashboardOverview } from "../dashboard.types";

// ================================
// BACKEND REQUEST ERROR
// ================================

export class DashboardBackendError extends Error {
  constructor(
    public readonly status: number,
    public readonly endpoint: string,
  ) {
    super(`Dashboard request failed: ${endpoint}`);

    this.name = "DashboardBackendError";
  }
}

// ================================
// LIST RESPONSE NORMALIZATION
// ================================

function createListSchema<T extends z.ZodType>(itemSchema: T) {
  const arraySchema = z.array(itemSchema);

  return z.union([
    arraySchema,

    z
      .object({
        value: arraySchema,
        Count: z.number().int().nonnegative(),
      })
      .refine((data) => data.Count === data.value.length, {
        message: "Invalid list count",
      })
      .transform((data) => data.value),
  ]);
}

// ================================
// AUTHENTICATED DATA FETCHING
// ================================

async function fetchDashboardData<T extends z.ZodType>(
  endpoint: string,
  accessToken: string,
  schema: T,
): Promise<z.output<T>> {
  const response = await backendRequest(endpoint, {
    method: "GET",
    accessToken,
  });

  if (!response.ok) {
    throw new DashboardBackendError(response.status, endpoint);
  }

  const data: unknown = await response.json();

  return schema.parse(data);
}

// ================================
// DASHBOARD OVERVIEW
// ================================

export async function getDashboardOverview(
  accessToken: string,
): Promise<DashboardOverview> {
  const [inventorySummary, products, categories, lowStock] = await Promise.all([
    fetchDashboardData(
      "/inventory/summary",
      accessToken,
      inventorySummarySchema,
    ),

    fetchDashboardData(
      "/products",
      accessToken,
      createListSchema(dashboardProductSchema),
    ),

    fetchDashboardData(
      "/categories",
      accessToken,
      createListSchema(dashboardCategorySchema),
    ),

    fetchDashboardData(
      "/inventory/low-stock",
      accessToken,
      createListSchema(dashboardInventorySchema),
    ),
  ]);

  return dashboardOverviewSchema.parse({
    inventorySummary,
    products,
    categories,
    lowStock,
  });
}
