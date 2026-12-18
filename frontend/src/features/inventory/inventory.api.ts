import { z } from "zod";

import {
  inventoryOverviewSchema,
  stockAdjustmentRequestSchema,
  validatedStockAdjustmentResponseSchema,
} from "./inventory.schemas";

import type { InventoryOverview } from "./types/inventory.types";

import type {
  StockAdjustmentRequest,
  StockAdjustmentResponse,
} from "./types/stock-adjustment.types";

// ================================
// INVENTORY API ERROR
// ================================

export class InventoryApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);

    this.name = "InventoryApiError";
  }
}

// ================================
// RESPONSE ERROR MESSAGE
// ================================

function getResponseMessage(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === "object" &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return fallback;
}

// ================================
// FETCH INVENTORY OVERVIEW
// ================================

export async function fetchInventoryOverview(
  signal?: AbortSignal,
): Promise<InventoryOverview> {
  const timeoutSignal = AbortSignal.timeout(60000);

  const requestSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  try {
    const response = await fetch("/api/inventory/overview", {
      method: "GET",

      credentials: "same-origin",

      cache: "no-store",

      headers: {
        Accept: "application/json",
      },

      signal: requestSignal,
    });

    const data: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      throw new InventoryApiError(
        getResponseMessage(data, "Unable to retrieve inventory information"),
        response.status,
      );
    }

    const result = inventoryOverviewSchema.safeParse(data);

    if (!result.success) {
      throw new InventoryApiError("Invalid inventory response", 502);
    }

    return result.data;
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }

    if (error instanceof InventoryApiError) {
      throw error;
    }

    if (timeoutSignal.aborted) {
      throw new InventoryApiError("Inventory request timed out", 504);
    }

    throw new InventoryApiError(
      "Unable to connect to the inventory service",
      503,
    );
  }
}

// ================================
// ADJUST INVENTORY STOCK
// ================================

export async function adjustInventoryStock(
  inventoryId: string,
  adjustment: StockAdjustmentRequest,
): Promise<StockAdjustmentResponse> {
  // ================================
  // VALIDATE REQUEST
  // ================================

  const idResult = z.uuid().safeParse(inventoryId);

  if (!idResult.success) {
    throw new InventoryApiError("Invalid inventory record ID", 400);
  }

  const payload = stockAdjustmentRequestSchema.safeParse(adjustment);

  if (!payload.success) {
    throw new InventoryApiError(
      payload.error.issues[0]?.message ?? "Invalid stock adjustment",
      400,
    );
  }

  const timeoutSignal = AbortSignal.timeout(60000);

  try {
    // ================================
    // SEND MUTATION
    // ================================

    const response = await fetch(
      `/api/inventory/${encodeURIComponent(idResult.data)}/adjust`,
      {
        method: "PATCH",

        credentials: "same-origin",

        cache: "no-store",

        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },

        body: JSON.stringify(payload.data),

        signal: timeoutSignal,
      },
    );

    const data: unknown = await response.json().catch(() => null);

    // ================================
    // HTTP ERROR HANDLING
    // ================================

    if (!response.ok) {
      throw new InventoryApiError(
        getResponseMessage(data, "Unable to adjust inventory stock"),
        response.status,
      );
    }

    // ================================
    // VALIDATE RESPONSE
    // ================================

    const result = validatedStockAdjustmentResponseSchema.safeParse(data);

    if (!result.success) {
      throw new InventoryApiError(
        "Unable to verify the stock adjustment. Refresh inventory before retrying.",
        502,
      );
    }

    const { inventory, movement } = result.data;

    const matchesQuantity =
      payload.data.operation === "ADJUSTMENT"
        ? movement.newStock === payload.data.quantity
        : movement.quantityDelta ===
          (payload.data.operation === "STOCK_IN"
            ? payload.data.quantity
            : -payload.data.quantity);

    if (
      inventory.id !== inventoryId ||
      movement.inventoryId !== inventoryId ||
      movement.type !== payload.data.operation ||
      !matchesQuantity
    ) {
      throw new InventoryApiError(
        "Stock adjustment response mismatch. Refresh inventory before retrying.",
        502,
      );
    }

    return result.data;
  } catch (error) {
    if (error instanceof InventoryApiError) {
      throw error;
    }

    if (timeoutSignal.aborted) {
      throw new InventoryApiError(
        "Stock adjustment timed out. Review current stock and movement history before retrying.",
        504,
      );
    }

    throw new InventoryApiError(
      "Unable to confirm the stock adjustment. Review current stock and movement history before retrying.",
      503,
    );
  }
}
