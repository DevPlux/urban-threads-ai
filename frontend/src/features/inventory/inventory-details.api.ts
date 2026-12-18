import { inventoryDetailsSchema } from "./inventory.schemas";

import { InventoryApiError } from "./inventory.api";

import type { InventoryDetails } from "./types/inventory.types";

// ================================
// FETCH INVENTORY DETAILS
// ================================

export async function fetchInventoryDetails(
  inventoryId: string,
  signal?: AbortSignal,
): Promise<InventoryDetails> {
  const timeoutSignal = AbortSignal.timeout(60000);

  const requestSignal = signal
    ? AbortSignal.any([signal, timeoutSignal])
    : timeoutSignal;

  try {
    const response = await fetch(
      `/api/inventory/${encodeURIComponent(inventoryId)}`,
      {
        method: "GET",

        credentials: "same-origin",

        cache: "no-store",

        headers: {
          Accept: "application/json",
        },

        signal: requestSignal,
      },
    );

    const data: unknown = await response.json().catch((error: unknown) => {
      if (requestSignal.aborted) {
        throw error;
      }

      return null;
    });

    // ================================
    // HTTP ERROR HANDLING
    // ================================

    if (!response.ok) {
      let message = "Unable to retrieve inventory details";

      if (
        data &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        message = data.message;
      }

      throw new InventoryApiError(message, response.status);
    }

    // ================================
    // RESPONSE VALIDATION
    // ================================

    const result = inventoryDetailsSchema.safeParse(data);

    if (!result.success) {
      throw new InventoryApiError("Invalid inventory details response", 502);
    }

    // ================================
    // RECORD IDENTITY VALIDATION
    // ================================

    if (result.data.record.id.toLowerCase() !== inventoryId.toLowerCase()) {
      throw new InventoryApiError("Unexpected inventory record returned", 502);
    }

    return result.data;
  } catch (error) {
    // Preserve external query cancellation.

    if (signal?.aborted) {
      throw error;
    }

    if (error instanceof InventoryApiError) {
      throw error;
    }

    if (timeoutSignal.aborted) {
      throw new InventoryApiError("Inventory details request timed out", 504);
    }

    throw new InventoryApiError(
      "Unable to connect to the inventory service",
      503,
    );
  }
}
