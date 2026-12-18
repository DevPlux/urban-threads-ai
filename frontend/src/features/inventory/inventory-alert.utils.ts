import type {
  InventoryAlert,
  InventoryAlertStatistics,
  InventoryAlertFilters,
} from "./types/inventory-alert.types";

import {
  INVENTORY_ALERT_TYPE_LABELS,
  INVENTORY_ALERT_SEVERITY_LABELS,
} from "./inventory-alert.config";

import { compareInventoryAlertPriority } from "./inventory-alert.engine";

// ================================
// ALERT STATISTICS
// ================================

export function getInventoryAlertStatistics(
  alerts: InventoryAlert[],
): InventoryAlertStatistics {
  const statistics: InventoryAlertStatistics = {
    totalAlerts: alerts.length,

    affectedRecords: new Set(alerts.map((alert) => alert.inventoryId)).size,

    criticalAlerts: 0,

    warningAlerts: 0,

    informationalAlerts: 0,

    outOfStockAlerts: 0,

    criticalStockAlerts: 0,

    lowStockAlerts: 0,

    fullyReservedAlerts: 0,

    highReservationAlerts: 0,

    excludedInventoryAlerts: 0,
  };

  for (const alert of alerts) {
    switch (alert.severity) {
      case "CRITICAL":
        statistics.criticalAlerts++;
        break;

      case "WARNING":
        statistics.warningAlerts++;
        break;

      case "INFO":
        statistics.informationalAlerts++;
        break;
    }

    switch (alert.type) {
      case "OUT_OF_STOCK":
        statistics.outOfStockAlerts++;
        break;

      case "CRITICAL_STOCK":
        statistics.criticalStockAlerts++;
        break;

      case "LOW_STOCK":
        statistics.lowStockAlerts++;
        break;

      case "FULLY_RESERVED":
        statistics.fullyReservedAlerts++;
        break;

      case "HIGH_RESERVATIONS":
        statistics.highReservationAlerts++;
        break;

      case "EXCLUDED_INVENTORY":
        statistics.excludedInventoryAlerts++;
        break;
    }
  }

  return statistics;
}

// ================================
// FILTER AND SORT ALERTS
// ================================

export function filterAndSortInventoryAlerts(
  alerts: InventoryAlert[],
  filters: InventoryAlertFilters,
): InventoryAlert[] {
  const searchTerms = filters.search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = alerts.filter((alert) => {
    const { record } = alert;

    if (filters.severity !== "ALL" && alert.severity !== filters.severity) {
      return false;
    }

    if (filters.type !== "ALL" && alert.type !== filters.type) {
      return false;
    }

    if (
      filters.categoryId !== "ALL" &&
      record.categoryId !== filters.categoryId
    ) {
      return false;
    }

    const searchable = [
      record.productName,
      record.productCode,
      record.sku,
      record.category,
      record.color,
      record.size,
      alert.title,
      alert.description,
      alert.recommendation,
      INVENTORY_ALERT_TYPE_LABELS[alert.type],
      INVENTORY_ALERT_SEVERITY_LABELS[alert.severity],
    ]
      .join(" ")
      .toLowerCase();

    return searchTerms.every((term) => searchable.includes(term));
  });

  return filtered.sort((first, second) => {
    const priority = compareInventoryAlertPriority(first, second);

    switch (filters.sort) {
      case "PRODUCT_ASC":
        return (
          first.record.productName.localeCompare(second.record.productName) ||
          priority
        );

      case "PRODUCT_DESC":
        return (
          second.record.productName.localeCompare(first.record.productName) ||
          priority
        );

      case "AVAILABLE_ASC":
        return (
          first.record.availableStock - second.record.availableStock || priority
        );

      case "AVAILABLE_DESC":
        return (
          second.record.availableStock - first.record.availableStock || priority
        );

      case "UPDATED_NEWEST":
        return (
          Date.parse(second.record.updatedAt) -
            Date.parse(first.record.updatedAt) || priority
        );

      case "SEVERITY":
      default:
        return priority;
    }
  });
}

// ================================
// ACTIVE FILTER COUNT
// ================================

export function getInventoryAlertActiveFilterCount(
  filters: InventoryAlertFilters,
): number {
  return [
    filters.search.trim() !== "",
    filters.severity !== "ALL",
    filters.type !== "ALL",
    filters.categoryId !== "ALL",
    filters.sort !== "SEVERITY",
  ].filter(Boolean).length;
}
