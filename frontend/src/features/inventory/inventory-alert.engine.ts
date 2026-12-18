import type { InventoryRecord } from "./types/inventory.types";

import type {
  InventoryAlert,
  InventoryAlertType,
  InventoryAlertSeverity,
} from "./types/inventory-alert.types";

import {
  INVENTORY_ALERT_RULES,
  INVENTORY_ALERT_SEVERITY_PRIORITY,
  INVENTORY_ALERT_TYPE_PRIORITY,
} from "./inventory-alert.config";

// ================================
// ALERT FACTORY
// ================================

function createAlert(
  record: InventoryRecord,
  type: InventoryAlertType,
  severity: InventoryAlertSeverity,
  title: string,
  description: string,
  recommendation: string,
): InventoryAlert {
  return {
    id: `${record.id}:${type}`,

    type,

    severity,

    title,

    description,

    recommendation,

    inventoryId: record.id,

    record,
  };
}

// ================================
// RESERVATION RATIO
// ================================

export function getInventoryReservationRatio(record: InventoryRecord): number {
  if (record.quantity <= 0) {
    return 0;
  }

  return record.reservedStock / record.quantity;
}

// ================================
// SINGLE RECORD ALERT GENERATION
// ================================

export function generateRecordAlerts(
  record: InventoryRecord,
): InventoryAlert[] {
  const alerts: InventoryAlert[] = [];

  // ================================
  // EXCLUDED CATALOGUE INVENTORY
  // ================================

  if (!record.isCatalogueActive) {
    if (record.quantity > 0) {
      alerts.push(
        createAlert(
          record,

          "EXCLUDED_INVENTORY",

          "INFO",

          "Inventory excluded from catalogue",

          `${record.quantity} physical units remain in the warehouse, but this product or variant is not eligible for sale.`,

          "Review the product or variant status and determine how the remaining inventory should be handled.",
        ),
      );
    }

    return alerts;
  }

  // ================================
  // FULLY RESERVED INVENTORY
  // ================================

  const isFullyReserved =
    record.quantity > 0 && record.reservedStock === record.quantity;

  if (isFullyReserved) {
    alerts.push(
      createAlert(
        record,

        "FULLY_RESERVED",

        "CRITICAL",

        "All physical stock is reserved",

        `All ${record.quantity} physical units are currently reserved. No units are available for new sales.`,

        "Review existing reservations and consider replenishing this variant.",
      ),
    );

    // Avoid generating a duplicate
    // out-of-stock or reservation warning.

    return alerts;
  }

  // ================================
  // STOCK LEVEL ALERTS
  // ================================

  const criticalThreshold = Math.floor(
    record.lowStockLevel * INVENTORY_ALERT_RULES.criticalStockRatio,
  );

  if (record.availableStock === 0) {
    alerts.push(
      createAlert(
        record,

        "OUT_OF_STOCK",

        "CRITICAL",

        "Product variant is out of stock",

        "No units are currently available for sale.",

        "Review demand and arrange stock replenishment.",
      ),
    );
  } else if (record.availableStock <= criticalThreshold) {
    alerts.push(
      createAlert(
        record,

        "CRITICAL_STOCK",

        "CRITICAL",

        "Critically low stock",

        `Only ${record.availableStock} units remain available. The configured low-stock threshold is ${record.lowStockLevel}.`,

        "Prioritize replenishment and review upcoming customer demand.",
      ),
    );
  } else if (record.availableStock <= record.lowStockLevel) {
    alerts.push(
      createAlert(
        record,

        "LOW_STOCK",

        "WARNING",

        "Stock below recommended level",

        `${record.availableStock} units are available against a configured threshold of ${record.lowStockLevel}.`,

        "Review replenishment requirements before stock becomes critical.",
      ),
    );
  }

  // ================================
  // HIGH RESERVATION ALERT
  // ================================

  const reservationRatio = getInventoryReservationRatio(record);

  if (
    record.quantity > 0 &&
    reservationRatio >= INVENTORY_ALERT_RULES.highReservationRatio
  ) {
    const reservationPercentage = Math.round(reservationRatio * 100);

    alerts.push(
      createAlert(
        record,

        "HIGH_RESERVATIONS",

        "WARNING",

        "High inventory reservations",

        `${reservationPercentage}% of physical stock is currently reserved, leaving ${record.availableStock} units available.`,

        "Review outstanding reservations and monitor available inventory.",
      ),
    );
  }

  return alerts;
}

// ================================
// DEFAULT ALERT ORDERING
// ================================

export function compareInventoryAlertPriority(
  first: InventoryAlert,
  second: InventoryAlert,
): number {
  return (
    INVENTORY_ALERT_SEVERITY_PRIORITY[first.severity] -
      INVENTORY_ALERT_SEVERITY_PRIORITY[second.severity] ||
    INVENTORY_ALERT_TYPE_PRIORITY[first.type] -
      INVENTORY_ALERT_TYPE_PRIORITY[second.type] ||
    first.record.availableStock - second.record.availableStock ||
    first.record.sku.localeCompare(second.record.sku) ||
    first.id.localeCompare(second.id)
  );
}

// ================================
// COMPLETE ALERT GENERATION
// ================================

export function generateInventoryAlerts(
  records: InventoryRecord[],
): InventoryAlert[] {
  return records
    .flatMap(generateRecordAlerts)
    .sort(compareInventoryAlertPriority);
}
