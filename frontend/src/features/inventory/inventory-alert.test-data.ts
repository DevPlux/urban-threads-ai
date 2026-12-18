import type { InventoryRecord } from "./types/inventory.types";

import { generateInventoryAlerts } from "./inventory-alert.engine";

import { getInventoryAlertStatistics } from "./inventory-alert.utils";

const baseRecord: InventoryRecord = {
  id: "00000000-0000-4000-8000-000000000001",

  productId: "00000000-0000-4000-8000-000000000002",

  variantId: "00000000-0000-4000-8000-000000000003",

  categoryId: "00000000-0000-4000-8000-000000000004",

  productCode: "TEST-001",

  productName: "Test Product",

  category: "T-Shirts",

  productStatus: "ACTIVE",

  imageUrl: null,

  sku: "TEST-001-BLK-M",

  color: "Black",

  size: "M",

  isActive: true,

  price: "2450.00",

  currency: "LKR",

  quantity: 20,

  reservedStock: 0,

  availableStock: 20,

  lowStockLevel: 10,

  stockStatus: "AVAILABLE",

  isCatalogueActive: true,

  isSellable: true,

  sellableStock: 20,

  createdAt: "2026-12-01T00:00:00.000Z",

  updatedAt: "2026-12-01T00:00:00.000Z",
};

function createTestRecord(
  index: number,
  quantity: number,
  reservedStock: number,
  active = true,
): InventoryRecord {
  const availableStock = quantity - reservedStock;

  return {
    ...baseRecord,

    id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,

    sku: `TEST-${index}`,

    quantity,

    reservedStock,

    availableStock,

    productStatus: active ? "ACTIVE" : "ARCHIVED",

    isCatalogueActive: active,

    sellableStock: active ? availableStock : 0,

    isSellable: active && availableStock > 0,

    stockStatus:
      availableStock === 0
        ? "OUT_OF_STOCK"
        : availableStock <= baseRecord.lowStockLevel
          ? "LOW_STOCK"
          : "AVAILABLE",
  };
}

const records = [
  createTestRecord(1, 30, 0),

  createTestRecord(2, 10, 0),

  createTestRecord(3, 5, 0),

  createTestRecord(4, 0, 0),

  createTestRecord(5, 20, 20),

  createTestRecord(6, 20, 16),

  createTestRecord(7, 100, 80),

  createTestRecord(8, 20, 0, false),
];

const alerts = generateInventoryAlerts(records);

const statistics = getInventoryAlertStatistics(alerts);

const expectedAlerts: Record<string, string[]> = {
  "TEST-1": [],
  "TEST-2": ["LOW_STOCK"],
  "TEST-3": ["CRITICAL_STOCK"],
  "TEST-4": ["OUT_OF_STOCK"],
  "TEST-5": ["FULLY_RESERVED"],
  "TEST-6": ["CRITICAL_STOCK", "HIGH_RESERVATIONS"],
  "TEST-7": ["HIGH_RESERVATIONS"],
  "TEST-8": ["EXCLUDED_INVENTORY"],
};

for (const record of records) {
  const actual = alerts
    .filter((alert) => alert.inventoryId === record.id)
    .map((alert) => alert.type)
    .sort();

  const expected = [...expectedAlerts[record.sku]].sort();

  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Alert test failed for ${record.sku}`);
  }
}

if (
  statistics.totalAlerts !== 8 ||
  statistics.affectedRecords !== 7 ||
  statistics.criticalAlerts !== 4 ||
  statistics.warningAlerts !== 3 ||
  statistics.informationalAlerts !== 1
) {
  throw new Error("Alert statistics test failed");
}

console.table(
  alerts.map((alert) => ({
    sku: alert.record.sku,

    type: alert.type,

    severity: alert.severity,
  })),
);

console.log(statistics);

console.log("All inventory alert tests passed.");
