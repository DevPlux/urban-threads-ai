import type {
  InventoryStockFilter,
  InventoryProductStatusFilter,
  InventoryVariantStatusFilter,
  InventoryAvailabilityFilter,
  InventorySizeFilter,
  InventorySortOption,
} from "./types/inventory.types";

interface FilterOption<T extends string> {
  label: string;
  value: T;
}

// ================================
// STOCK HEALTH OPTIONS
// ================================

export const INVENTORY_STOCK_OPTIONS: FilterOption<InventoryStockFilter>[] = [
  { label: "All stock statuses", value: "ALL" },
  { label: "Healthy stock", value: "AVAILABLE" },
  { label: "Low stock", value: "LOW_STOCK" },
  { label: "Out of stock", value: "OUT_OF_STOCK" },
];

// ================================
// PRODUCT STATUS OPTIONS
// ================================

export const INVENTORY_PRODUCT_STATUS_OPTIONS: FilterOption<InventoryProductStatusFilter>[] =
  [
    { label: "All product statuses", value: "ALL" },
    { label: "Active products", value: "ACTIVE" },
    { label: "Inactive products", value: "INACTIVE" },
    { label: "Archived products", value: "ARCHIVED" },
  ];

// ================================
// VARIANT STATUS OPTIONS
// ================================

export const INVENTORY_VARIANT_STATUS_OPTIONS: FilterOption<InventoryVariantStatusFilter>[] =
  [
    { label: "All variant statuses", value: "ALL" },
    { label: "Active variants", value: "ACTIVE" },
    { label: "Inactive variants", value: "INACTIVE" },
  ];

// ================================
// AVAILABILITY OPTIONS
// ================================

export const INVENTORY_AVAILABILITY_OPTIONS: FilterOption<InventoryAvailabilityFilter>[] =
  [
    { label: "All availability", value: "ALL" },
    { label: "Sellable", value: "SELLABLE" },
    { label: "Not sellable", value: "NOT_SELLABLE" },
    {
      label: "Catalogue active",
      value: "CATALOGUE_ACTIVE",
    },
    {
      label: "Catalogue excluded",
      value: "CATALOGUE_EXCLUDED",
    },
    {
      label: "Has reservations",
      value: "HAS_RESERVATIONS",
    },
  ];

// ================================
// CLOTHING SIZE OPTIONS
// ================================

export const INVENTORY_SIZE_OPTIONS: FilterOption<InventorySizeFilter>[] = [
  { label: "All sizes", value: "ALL" },
  { label: "XS", value: "XS" },
  { label: "S", value: "S" },
  { label: "M", value: "M" },
  { label: "L", value: "L" },
  { label: "XL", value: "XL" },
  { label: "XXL", value: "XXL" },
];

// ================================
// SORT OPTIONS
// ================================

export const INVENTORY_SORT_OPTIONS: FilterOption<InventorySortOption>[] = [
  { label: "SKU: A–Z", value: "SKU_ASC" },
  { label: "SKU: Z–A", value: "SKU_DESC" },
  { label: "Product: A–Z", value: "PRODUCT_ASC" },
  { label: "Product: Z–A", value: "PRODUCT_DESC" },
  {
    label: "Physical stock: Low to high",
    value: "QUANTITY_ASC",
  },
  {
    label: "Physical stock: High to low",
    value: "QUANTITY_DESC",
  },
  {
    label: "Available stock: Low to high",
    value: "AVAILABLE_ASC",
  },
  {
    label: "Available stock: High to low",
    value: "AVAILABLE_DESC",
  },
  {
    label: "Sellable stock: Low to high",
    value: "SELLABLE_ASC",
  },
  {
    label: "Sellable stock: High to low",
    value: "SELLABLE_DESC",
  },
  {
    label: "Recently updated",
    value: "UPDATED_NEWEST",
  },
  {
    label: "Oldest updated",
    value: "UPDATED_OLDEST",
  },
];
