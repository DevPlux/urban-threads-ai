import { dashboardOverviewSchema } from "./dashboard.schemas";

import type { DashboardOverview } from "./dashboard.types";

// ================================
// DASHBOARD API ERROR
// ================================

export class DashboardApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);

    this.name = "DashboardApiError";
  }
}

// ================================
// GET DASHBOARD OVERVIEW
// ================================

export async function fetchDashboardOverview(
  signal?: AbortSignal,
): Promise<DashboardOverview> {
  const response = await fetch("/api/dashboard/overview", {
    method: "GET",
    credentials: "same-origin",
    cache: "no-store",
    signal,

    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new DashboardApiError(
      typeof error?.message === "string"
        ? error.message
        : "Unable to load dashboard data",
      response.status,
    );
  }

  const data: unknown = await response.json();

  const result = dashboardOverviewSchema.safeParse(data);

  if (!result.success) {
    throw new DashboardApiError("Invalid dashboard response", 502);
  }

  return result.data;
}
