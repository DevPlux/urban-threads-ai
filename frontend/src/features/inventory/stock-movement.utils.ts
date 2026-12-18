import type {
  StockMovement,
  StockMovementFilters,
} from "./types/inventory.types";

import { getStockMovementLabel } from "./inventory.utils";

// ================================
// DEFAULT FILTERS
// ================================

export const DEFAULT_STOCK_MOVEMENT_FILTERS: StockMovementFilters = {
  search: "",
  type: "ALL",
  sort: "NEWEST",
};

// ================================
// MOVEMENT STATISTICS
// ================================

export interface StockMovementStatistics {
  totalMovements: number;

  stockReceived: number;

  stockRemoved: number;

  correctionDelta: number;

  netPhysicalChange: number;

  reservedUnits: number;

  releasedUnits: number;

  netReservedChange: number;
}

export function getStockMovementStatistics(
  movements: StockMovement[],
): StockMovementStatistics {
  const statistics: StockMovementStatistics = {
    totalMovements: movements.length,

    stockReceived: 0,

    stockRemoved: 0,

    correctionDelta: 0,

    netPhysicalChange: 0,

    reservedUnits: 0,

    releasedUnits: 0,

    netReservedChange: 0,
  };

  for (const movement of movements) {
    statistics.netPhysicalChange += movement.quantityDelta;

    statistics.netReservedChange += movement.reservedDelta;

    switch (movement.type) {
      case "STOCK_IN":
        statistics.stockReceived += Math.max(0, movement.quantityDelta);

        break;

      case "STOCK_OUT":
        statistics.stockRemoved += Math.max(0, -movement.quantityDelta);

        break;

      case "ADJUSTMENT":
        statistics.correctionDelta += movement.quantityDelta;

        break;

      case "RESERVATION":
        statistics.reservedUnits += Math.max(0, movement.reservedDelta);

        break;

      case "RELEASE":
        statistics.releasedUnits += Math.max(0, -movement.reservedDelta);

        break;
    }
  }

  return statistics;
}

// ================================
// HISTORICAL CHART DATA
// ================================

export interface StockHistoryPoint {
  id: string;

  sequence: number;

  label: string;

  timestamp: string;

  quantity: number;

  quantityDelta: number;

  movement: string;
}

export function buildStockHistory(
  movements: StockMovement[],
): StockHistoryPoint[] {
  if (movements.length === 0) {
    return [];
  }

  const chronological = [...movements].sort(
    (first, second) =>
      Date.parse(first.createdAt) - Date.parse(second.createdAt),
  );

  const firstMovement = chronological[0];

  return [
    {
      id: "opening-stock",

      sequence: 0,

      label: "Opening",

      timestamp: firstMovement.createdAt,

      quantity: firstMovement.previousStock,

      quantityDelta: 0,

      movement: "Opening stock",
    },

    ...chronological.map((movement, index) => ({
      id: movement.id,

      sequence: index + 1,

      label: `#${index + 1}`,

      timestamp: movement.createdAt,

      quantity: movement.newStock,

      quantityDelta: movement.quantityDelta,

      movement: getStockMovementLabel(movement.type),
    })),
  ];
}

// ================================
// SEARCH, FILTER AND SORT
// ================================

export function filterAndSortStockMovements(
  movements: StockMovement[],
  filters: StockMovementFilters,
): StockMovement[] {
  const searchTerms = filters.search
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = movements.filter((movement) => {
    if (filters.type !== "ALL" && movement.type !== filters.type) {
      return false;
    }

    const searchable = [
      movement.type,
      getStockMovementLabel(movement.type),
      movement.reason ?? "",
      movement.reference ?? "",
      movement.quantityDelta.toString(),
      movement.reservedDelta.toString(),
    ]
      .join(" ")
      .toLowerCase();

    return searchTerms.every((term) => searchable.includes(term));
  });

  return filtered.sort((first, second) => {
    const newestFirst =
      Date.parse(second.createdAt) - Date.parse(first.createdAt);

    switch (filters.sort) {
      case "OLDEST":
        return -newestFirst;

      case "QUANTITY_ASC":
        return first.quantityDelta - second.quantityDelta || newestFirst;

      case "QUANTITY_DESC":
        return second.quantityDelta - first.quantityDelta || newestFirst;

      case "NEWEST":
      default:
        return newestFirst;
    }
  });
}

// ================================
// SIGNED QUANTITY FORMATTING
// ================================

export function formatSignedQuantity(quantity: number): string {
  const formatted = new Intl.NumberFormat("en-LK", {
    maximumFractionDigits: 0,
  }).format(quantity);

  return quantity > 0 ? `+${formatted}` : formatted;
}
