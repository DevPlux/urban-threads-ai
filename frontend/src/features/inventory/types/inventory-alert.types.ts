import type { InventoryRecord } from "./inventory.types";

// ================================
// ALERT SEVERITY
// ================================

export type InventoryAlertSeverity = "CRITICAL" | "WARNING" | "INFO";

// ================================
// ALERT TYPES
// ================================

export type InventoryAlertType =
  | "OUT_OF_STOCK"
  | "CRITICAL_STOCK"
  | "LOW_STOCK"
  | "FULLY_RESERVED"
  | "HIGH_RESERVATIONS"
  | "EXCLUDED_INVENTORY";

// ================================
// INVENTORY ALERT
// ================================

export interface InventoryAlert {
  id: string;

  type: InventoryAlertType;

  severity: InventoryAlertSeverity;

  title: string;

  description: string;

  recommendation: string;

  inventoryId: string;

  record: InventoryRecord;
}

// ================================
// ALERT STATISTICS
// ================================

export interface InventoryAlertStatistics {
  totalAlerts: number;

  affectedRecords: number;

  criticalAlerts: number;

  warningAlerts: number;

  informationalAlerts: number;

  outOfStockAlerts: number;

  criticalStockAlerts: number;

  lowStockAlerts: number;

  fullyReservedAlerts: number;

  highReservationAlerts: number;

  excludedInventoryAlerts: number;
}

// ================================
// ALERT FILTERS
// ================================

export type InventoryAlertSeverityFilter = "ALL" | InventoryAlertSeverity;

export type InventoryAlertTypeFilter = "ALL" | InventoryAlertType;

export type InventoryAlertSortOption =
  | "SEVERITY"
  | "PRODUCT_ASC"
  | "PRODUCT_DESC"
  | "AVAILABLE_ASC"
  | "AVAILABLE_DESC"
  | "UPDATED_NEWEST";

export interface InventoryAlertFilters {
  search: string;

  severity: InventoryAlertSeverityFilter;

  type: InventoryAlertTypeFilter;

  categoryId: string;

  sort: InventoryAlertSortOption;
}
