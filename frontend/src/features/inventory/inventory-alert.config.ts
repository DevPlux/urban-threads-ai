import type {
  InventoryAlertSeverity,
  InventoryAlertType,
  InventoryAlertFilters,
} from "./types/inventory-alert.types";

// ================================
// BUSINESS RULE CONFIGURATION
// ================================

export const INVENTORY_ALERT_RULES = {
  criticalStockRatio: 0.5,

  highReservationRatio: 0.8,
} as const;

// ================================
// SEVERITY PRIORITY
// ================================

export const INVENTORY_ALERT_SEVERITY_PRIORITY: Record<
  InventoryAlertSeverity,
  number
> = {
  CRITICAL: 0,

  WARNING: 1,

  INFO: 2,
};

// ================================
// ALERT TYPE PRIORITY
// ================================

export const INVENTORY_ALERT_TYPE_PRIORITY: Record<InventoryAlertType, number> =
  {
    OUT_OF_STOCK: 0,

    FULLY_RESERVED: 1,

    CRITICAL_STOCK: 2,

    LOW_STOCK: 3,

    HIGH_RESERVATIONS: 4,

    EXCLUDED_INVENTORY: 5,
  };

// ================================
// ALERT LABELS
// ================================

export const INVENTORY_ALERT_TYPE_LABELS: Record<InventoryAlertType, string> = {
  OUT_OF_STOCK: "Out of stock",

  CRITICAL_STOCK: "Critical stock",

  LOW_STOCK: "Low stock",

  FULLY_RESERVED: "Fully reserved",

  HIGH_RESERVATIONS: "High reservations",

  EXCLUDED_INVENTORY: "Excluded inventory",
};

export const INVENTORY_ALERT_SEVERITY_LABELS: Record<
  InventoryAlertSeverity,
  string
> = {
  CRITICAL: "Critical",

  WARNING: "Warning",

  INFO: "Information",
};

// ================================
// DEFAULT FILTERS
// ================================

export const DEFAULT_INVENTORY_ALERT_FILTERS: InventoryAlertFilters = {
  search: "",

  severity: "ALL",

  type: "ALL",

  categoryId: "ALL",

  sort: "SEVERITY",
};
