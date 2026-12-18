import type {
  InventoryRecord,
  InventoryFilters,
  InventoryStockStatus,
  InventoryCategoryOption,
  StockAdjustmentOperation,
  StockAdjustmentPreview,
  StockMovementType,
} from "./types/inventory.types";

// ================================
// DEFAULT FILTERS
// ================================

export const DEFAULT_INVENTORY_FILTERS: InventoryFilters = {
  search: "",
  categoryId: "ALL",
  stockStatus: "ALL",
  productStatus: "ALL",
  variantStatus: "ALL",
  availability: "ALL",
  size: "ALL",
  sort: "SKU_ASC",
};

// ================================
// NUMBER FORMATTING
// ================================

export function formatInventoryQuantity(quantity: number): string {
  return new Intl.NumberFormat("en-LK").format(quantity);
}

export function formatInventoryDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown";
  }

  return new Intl.DateTimeFormat("en-LK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Colombo",
  }).format(date);
}

// ================================
// STOCK STATUS
// ================================

export function getInventoryStockStatus(
  availableStock: number,
  lowStockLevel: number,
): InventoryStockStatus {
  if (availableStock <= 0) {
    return "OUT_OF_STOCK";
  }

  if (availableStock <= lowStockLevel) {
    return "LOW_STOCK";
  }

  return "AVAILABLE";
}

export function getInventoryStockStatusLabel(
  status: InventoryStockStatus,
): string {
  switch (status) {
    case "AVAILABLE":
      return "Healthy stock";

    case "LOW_STOCK":
      return "Low stock";

    case "OUT_OF_STOCK":
      return "Out of stock";
  }
}

// ================================
// MOVEMENT LABELS
// ================================

export function getStockMovementLabel(type: StockMovementType): string {
  switch (type) {
    case "STOCK_IN":
      return "Stock in";

    case "STOCK_OUT":
      return "Stock out";

    case "ADJUSTMENT":
      return "Stock correction";

    case "RESERVATION":
      return "Reservation";

    case "RELEASE":
      return "Reservation released";
  }
}

// ================================
// CATEGORY OPTIONS
// ================================

export function getInventoryCategories(
  records: InventoryRecord[],
): InventoryCategoryOption[] {
  const categories = new Map<string, InventoryCategoryOption>();

  for (const record of records) {
    categories.set(record.categoryId, {
      id: record.categoryId,
      name: record.category,
    });
  }

  return Array.from(categories.values()).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

// ================================
// SEARCH AND FILTERING
// ================================

export function filterAndSortInventory(
  records: InventoryRecord[],
  filters: InventoryFilters,
): InventoryRecord[] {
  const search = filters.search.trim().toLowerCase();

  const filtered = records.filter((record) => {
    // Search

    if (search) {
      const searchableText = [
        record.productName,
        record.productCode,
        record.sku,
        record.category,
        record.color,
        record.size,
      ]
        .join(" ")
        .toLowerCase();

      const searchTerms = search.split(/\s+/);

      if (!searchTerms.every((term) => searchableText.includes(term))) {
        return false;
      }
    }

    // Category

    if (
      filters.categoryId !== "ALL" &&
      record.categoryId !== filters.categoryId
    ) {
      return false;
    }

    // Stock health

    if (
      filters.stockStatus !== "ALL" &&
      record.stockStatus !== filters.stockStatus
    ) {
      return false;
    }

    // Product lifecycle

    if (
      filters.productStatus !== "ALL" &&
      record.productStatus !== filters.productStatus
    ) {
      return false;
    }

    // Variant lifecycle

    if (filters.variantStatus === "ACTIVE" && !record.isActive) {
      return false;
    }

    if (filters.variantStatus === "INACTIVE" && record.isActive) {
      return false;
    }

    // Clothing size

    if (filters.size !== "ALL" && record.size !== filters.size) {
      return false;
    }

    // Catalogue availability

    switch (filters.availability) {
      case "SELLABLE":
        if (!record.isSellable) return false;
        break;

      case "NOT_SELLABLE":
        if (record.isSellable) return false;
        break;

      case "CATALOGUE_ACTIVE":
        if (!record.isCatalogueActive) return false;
        break;

      case "CATALOGUE_EXCLUDED":
        if (record.isCatalogueActive) return false;
        break;

      case "HAS_RESERVATIONS":
        if (record.reservedStock === 0) return false;
        break;
    }

    return true;
  });

  // ================================
  // SORTING
  // ================================

  return filtered.sort((a, b) => {
    let comparison = 0;

    switch (filters.sort) {
      case "SKU_ASC":
        comparison = a.sku.localeCompare(b.sku);
        break;

      case "SKU_DESC":
        comparison = b.sku.localeCompare(a.sku);
        break;

      case "PRODUCT_ASC":
        comparison = a.productName.localeCompare(b.productName);
        break;

      case "PRODUCT_DESC":
        comparison = b.productName.localeCompare(a.productName);
        break;

      case "QUANTITY_ASC":
        comparison = a.quantity - b.quantity;
        break;

      case "QUANTITY_DESC":
        comparison = b.quantity - a.quantity;
        break;

      case "AVAILABLE_ASC":
        comparison = a.availableStock - b.availableStock;
        break;

      case "AVAILABLE_DESC":
        comparison = b.availableStock - a.availableStock;
        break;

      case "SELLABLE_ASC":
        comparison = a.sellableStock - b.sellableStock;
        break;

      case "SELLABLE_DESC":
        comparison = b.sellableStock - a.sellableStock;
        break;

      case "UPDATED_NEWEST":
        comparison = Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
        break;

      case "UPDATED_OLDEST":
        comparison = Date.parse(a.updatedAt) - Date.parse(b.updatedAt);
        break;
    }

    return comparison || a.sku.localeCompare(b.sku);
  });
}

// ================================
// STOCK ADJUSTMENT PREVIEW
// ================================

export function getStockAdjustmentPreview(
  record: InventoryRecord,
  operation: StockAdjustmentOperation,
  quantity: number,
): StockAdjustmentPreview {
  let newQuantity = record.quantity;

  let error: string | null = null;

  // Validate requested quantity

  if (!Number.isInteger(quantity) || quantity < 0 || quantity > 1000000) {
    error = "Quantity must be a whole number between 0 and 1,000,000.";
  } else if (operation !== "ADJUSTMENT" && quantity === 0) {
    error = "Stock-in and stock-out quantities must be greater than zero.";
  } else {
    switch (operation) {
      case "STOCK_IN":
        newQuantity = record.quantity + quantity;
        break;

      case "STOCK_OUT":
        newQuantity = record.quantity - quantity;
        break;

      case "ADJUSTMENT":
        newQuantity = quantity;
        break;
    }

    if (newQuantity < 0) {
      error = "Insufficient physical stock.";
    } else if (newQuantity > 2147483647) {
      error = "Stock quantity exceeds database limit.";
    } else if (newQuantity < record.reservedStock) {
      error = "Stock cannot be reduced below reserved quantity.";
    } else if (newQuantity === record.quantity) {
      error = "Stock adjustment does not change inventory.";
    }
  }

  // Invalid operations retain current values

  if (error) {
    newQuantity = record.quantity;
  }

  const newAvailableStock = newQuantity - record.reservedStock;

  const newSellableStock = record.isCatalogueActive ? newAvailableStock : 0;

  return {
    previousQuantity: record.quantity,

    newQuantity,

    quantityDelta: newQuantity - record.quantity,

    reservedStock: record.reservedStock,

    newAvailableStock,

    newSellableStock,

    newStockStatus: getInventoryStockStatus(
      newAvailableStock,
      record.lowStockLevel,
    ),

    isValid: error === null,

    error,
  };
}

// ================================
// ACTIVE FILTER COUNT
// ================================

export function getInventoryActiveFilterCount(
  filters: InventoryFilters,
): number {
  return [
    filters.search.trim() !== "",
    filters.categoryId !== "ALL",
    filters.stockStatus !== "ALL",
    filters.productStatus !== "ALL",
    filters.variantStatus !== "ALL",
    filters.availability !== "ALL",
    filters.size !== "ALL",
  ].filter(Boolean).length;
}

// ================================
// FILTER STATE
// ================================

export function hasInventoryFilters(filters: InventoryFilters): boolean {
  return getInventoryActiveFilterCount(filters) > 0;
}

export function hasInventoryCustomSort(filters: InventoryFilters): boolean {
  return filters.sort !== DEFAULT_INVENTORY_FILTERS.sort;
}

// ================================
// WAREHOUSE QUICK FILTER COUNTS
// ================================

export function getInventoryQuickFilterCounts(records: InventoryRecord[]) {
  return {
    ALL: records.length,

    AVAILABLE: records.filter((record) => record.stockStatus === "AVAILABLE")
      .length,

    LOW_STOCK: records.filter((record) => record.stockStatus === "LOW_STOCK")
      .length,

    OUT_OF_STOCK: records.filter(
      (record) => record.stockStatus === "OUT_OF_STOCK",
    ).length,
  };
}
