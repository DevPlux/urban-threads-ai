import "server-only";

import { backendRequest } from "@/lib/server/backend-api";

import {
  inventoryRecordSchema,
  inventoryRecordsResponseSchema,
  inventorySummarySchema,
  inventoryOverviewSchema,
  stockMovementsResponseSchema,
  stockAdjustmentRequestSchema,
  validatedStockAdjustmentResponseSchema,
  inventoryDetailsSchema,
} from "../inventory.schemas";

import type {
  InventoryRecord,
  InventorySummary,
  InventoryOverview,
  StockMovement,
  InventoryDetails,
} from "../types/inventory.types";

import type {
  StockAdjustmentRequest,
  StockAdjustmentResponse,
} from "../types/stock-adjustment.types";

// ================================
// BACKEND ERROR
// ================================

export class InventoryBackendError extends Error {
  constructor(
    public readonly status: number,
    public readonly endpoint: string,
    message?: string,
  ) {
    super(message ?? `Inventory backend request failed: ${endpoint}`);

    this.name = "InventoryBackendError";
  }
}

// ================================
// BACKEND REQUEST HELPER
// ================================

async function fetchInventoryData(
  endpoint: string,
  accessToken: string,
): Promise<unknown> {
  const response = await backendRequest(endpoint, {
    method: "GET",
    accessToken,
  });

  if (!response.ok) {
    throw new InventoryBackendError(response.status, endpoint);
  }

  return response.json();
}

// ================================
// INVENTORY RECORDS
// ================================

export async function getInventoryRecords(
  accessToken: string,
): Promise<InventoryRecord[]> {
  const data = await fetchInventoryData("/inventory", accessToken);

  return inventoryRecordsResponseSchema.parse(data);
}

// ================================
// INVENTORY SUMMARY
// ================================

export async function getInventorySummary(
  accessToken: string,
): Promise<InventorySummary> {
  const data = await fetchInventoryData("/inventory/summary", accessToken);

  return inventorySummarySchema.parse(data);
}

// ================================
// INVENTORY OVERVIEW
// ================================

export async function getInventoryOverview(
  accessToken: string,
): Promise<InventoryOverview> {
  const summary = await getInventorySummary(accessToken);

  const records = await getInventoryRecords(accessToken);

  return inventoryOverviewSchema.parse({
    summary,
    records,
  });
}

// ================================
// INVENTORY DETAILS
// ================================

export async function getInventoryDetails(
  accessToken: string,
  inventoryId: string,
): Promise<InventoryRecord> {
  const data = await fetchInventoryData(
    `/inventory/${encodeURIComponent(inventoryId)}`,
    accessToken,
  );

  return inventoryRecordSchema.parse(data);
}

// ================================
// INVENTORY SKU LOOKUP
// ================================

export async function getInventoryBySku(
  accessToken: string,
  sku: string,
): Promise<InventoryRecord> {
  const data = await fetchInventoryData(
    `/inventory/sku/${encodeURIComponent(sku)}`,
    accessToken,
  );

  return inventoryRecordSchema.parse(data);
}

// ================================
// LOW STOCK RECORDS
// ================================

export async function getLowStockRecords(
  accessToken: string,
): Promise<InventoryRecord[]> {
  const data = await fetchInventoryData("/inventory/low-stock", accessToken);

  return inventoryRecordsResponseSchema.parse(data);
}

// ================================
// OUT OF STOCK RECORDS
// ================================

export async function getOutOfStockRecords(
  accessToken: string,
): Promise<InventoryRecord[]> {
  const data = await fetchInventoryData("/inventory/out-of-stock", accessToken);

  return inventoryRecordsResponseSchema.parse(data);
}

// ================================
// STOCK MOVEMENT HISTORY
// ================================

export async function getStockMovements(
  accessToken: string,
  inventoryId: string,
): Promise<StockMovement[]> {
  const data = await fetchInventoryData(
    `/inventory/${encodeURIComponent(inventoryId)}/movements`,
    accessToken,
  );

  return stockMovementsResponseSchema.parse(data);
}

// ================================
// STOCK ADJUSTMENT
// ================================

export async function adjustInventoryOnBackend(
  accessToken: string,
  inventoryId: string,
  adjustment: StockAdjustmentRequest,
): Promise<StockAdjustmentResponse> {
  const payload = stockAdjustmentRequestSchema.parse(adjustment);

  const endpoint = `/inventory/${encodeURIComponent(inventoryId)}/adjust`;

  const response = await backendRequest(endpoint, {
    method: "PATCH",

    accessToken,

    body: JSON.stringify(payload),

    signal: AbortSignal.timeout(30000),
  });

  const data: unknown = await response.json().catch(() => null);

  // ================================
  // BACKEND ERROR HANDLING
  // ================================

  if (!response.ok) {
    let message = "Unable to adjust inventory stock";

    if (
      [400, 404, 409].includes(response.status) &&
      data &&
      typeof data === "object" &&
      "message" in data
    ) {
      if (typeof data.message === "string") {
        message = data.message;
      } else if (Array.isArray(data.message)) {
        const messages = data.message.filter(
          (item): item is string => typeof item === "string",
        );

        if (messages.length > 0) {
          message = messages.join(". ");
        }
      }
    }

    throw new InventoryBackendError(response.status, endpoint, message);
  }

  // ================================
  // VALIDATE RESPONSE
  // ================================

  const result = validatedStockAdjustmentResponseSchema.safeParse(data);

  if (!result.success) {
    throw new InventoryBackendError(
      502,
      endpoint,
      "Unable to verify the stock adjustment result. Refresh inventory before retrying.",
    );
  }

  const { inventory, movement } = result.data;

  // ================================
  // VERIFY MUTATION IDENTITY
  // ================================

  const matchesQuantity =
    payload.operation === "ADJUSTMENT"
      ? movement.newStock === payload.quantity
      : movement.quantityDelta ===
        (payload.operation === "STOCK_IN"
          ? payload.quantity
          : -payload.quantity);

  if (
    inventory.id !== inventoryId ||
    movement.inventoryId !== inventoryId ||
    movement.type !== payload.operation ||
    !matchesQuantity
  ) {
    throw new InventoryBackendError(
      502,
      endpoint,
      "Stock adjustment response mismatch. Refresh inventory before retrying.",
    );
  }

  return result.data;
}

// ================================
// COMPLETE INVENTORY DETAILS
// ================================

export async function getCompleteInventoryDetails(
  accessToken: string,
  inventoryId: string,
): Promise<InventoryDetails> {
  const record = await getInventoryDetails(accessToken, inventoryId);

  const movements = await getStockMovements(accessToken, inventoryId);

  return inventoryDetailsSchema.parse({
    record,
    movements,
  });
}
