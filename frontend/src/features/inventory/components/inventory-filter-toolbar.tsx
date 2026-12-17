"use client";

import { useId, useState } from "react";

import {
  ChevronDown,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { cn } from "@/lib/utils";

import {
  INVENTORY_STOCK_OPTIONS,
  INVENTORY_PRODUCT_STATUS_OPTIONS,
  INVENTORY_VARIANT_STATUS_OPTIONS,
  INVENTORY_AVAILABILITY_OPTIONS,
  INVENTORY_SIZE_OPTIONS,
  INVENTORY_SORT_OPTIONS,
} from "../inventory-filter.config";

import {
  DEFAULT_INVENTORY_FILTERS,
  getInventoryActiveFilterCount,
  hasInventoryCustomSort,
} from "../inventory.utils";

import type {
  InventoryCategoryOption,
  InventoryFilters,
} from "../types/inventory.types";

import InventoryFilterSelect from "./inventory-filter-select";

// ================================
// PROPS
// ================================

interface InventoryFilterToolbarProps {
  filters: InventoryFilters;

  categories: InventoryCategoryOption[];

  onFiltersChange: (filters: InventoryFilters) => void;
}

// ================================
// FILTER TOOLBAR
// ================================

export default function InventoryFilterToolbar({
  filters,
  categories,
  onFiltersChange,
}: InventoryFilterToolbarProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const advancedPanelId = useId();

  const activeFilterCount = getInventoryActiveFilterCount(filters);

  const canReset = activeFilterCount > 0 || hasInventoryCustomSort(filters);

  const categoryOptions = [
    {
      label: "All categories",
      value: "ALL",
    },
    ...categories.map((category) => ({
      label: category.name,
      value: category.id,
    })),
  ];

  function updateFilter<K extends keyof InventoryFilters>(
    key: K,
    value: InventoryFilters[K],
  ) {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  }

  return (
    <div className="min-w-0 space-y-4">
      {/* SEARCH AND PRIMARY CONTROLS */}

      <div
        className="
          flex min-w-0 flex-col gap-3
          xl:flex-row xl:items-center
        "
      >
        {/* SEARCH */}

        <div className="relative min-w-0 flex-1">
          <Search
            className="
              pointer-events-none absolute
              left-3 top-1/2 size-4
              -translate-y-1/2
              text-muted-foreground
            "
          />

          <Input
            type="search"
            aria-label="Search inventory"
            placeholder="Search product, SKU, color or size..."
            value={filters.search}
            onChange={(event) => updateFilter("search", event.target.value)}
            className="
              w-full min-w-0 pl-9 pr-10
              [&::-webkit-search-cancel-button]:hidden
            "
          />

          {filters.search && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear inventory search"
              onClick={() => updateFilter("search", "")}
              className="
                absolute right-1 top-1/2
                size-7 -translate-y-1/2
              "
            >
              <X className="size-4" />
            </Button>
          )}
        </div>

        {/* FILTER CONTROLS */}

        <div
          className="
            grid min-w-0 grid-cols-1 gap-2
            min-[380px]:grid-cols-2
            xl:flex xl:shrink-0
          "
        >
          <Button
            type="button"
            variant="outline"
            aria-expanded={showAdvanced}
            aria-controls={advancedPanelId}
            onClick={() => setShowAdvanced((previous) => !previous)}
            className={cn(
              "min-w-0 gap-2",
              showAdvanced && "border-primary/40 bg-primary/5",
            )}
          >
            <SlidersHorizontal className="size-4 shrink-0" />

            <span>Filters</span>

            {activeFilterCount > 0 && (
              <span
                className="
                  rounded-md bg-primary/10
                  px-1.5 py-0.5 text-xs
                  text-primary
                "
              >
                {activeFilterCount}
              </span>
            )}

            <ChevronDown
              className={cn(
                "size-3.5 shrink-0 transition-transform",
                showAdvanced && "rotate-180",
              )}
            />
          </Button>

          <Button
            type="button"
            variant="ghost"
            disabled={!canReset}
            onClick={() =>
              onFiltersChange({
                ...DEFAULT_INVENTORY_FILTERS,
              })
            }
            className="min-w-0 gap-2"
          >
            <RotateCcw className="size-4 shrink-0" />
            Reset filters
          </Button>
        </div>
      </div>

      {/* SORTING */}

      <div className="min-w-0 sm:max-w-sm">
        <InventoryFilterSelect
          label="Sort inventory"
          value={filters.sort}
          options={INVENTORY_SORT_OPTIONS}
          onValueChange={(value) => updateFilter("sort", value)}
        />
      </div>

      {/* ADVANCED FILTER PANEL */}

      <div
        id={advancedPanelId}
        hidden={!showAdvanced}
        className="
          min-w-0 rounded-xl
          border bg-muted/20 p-3 sm:p-4
        "
      >
        <div className="mb-4 space-y-1">
          <h3 className="text-sm font-semibold">Advanced filters</h3>

          <p
            className="
              text-xs leading-relaxed
              text-muted-foreground
            "
          >
            Combine filters to locate specific inventory records.
          </p>
        </div>

        <div
          className="
            grid min-w-0 grid-cols-1 gap-4
            sm:grid-cols-2
            xl:grid-cols-3
          "
        >
          <InventoryFilterSelect
            label="Category"
            value={filters.categoryId}
            options={categoryOptions}
            onValueChange={(value) => updateFilter("categoryId", value)}
          />

          <InventoryFilterSelect
            label="Stock health"
            value={filters.stockStatus}
            options={INVENTORY_STOCK_OPTIONS}
            onValueChange={(value) => updateFilter("stockStatus", value)}
          />

          <InventoryFilterSelect
            label="Product status"
            value={filters.productStatus}
            options={INVENTORY_PRODUCT_STATUS_OPTIONS}
            onValueChange={(value) => updateFilter("productStatus", value)}
          />

          <InventoryFilterSelect
            label="Variant status"
            value={filters.variantStatus}
            options={INVENTORY_VARIANT_STATUS_OPTIONS}
            onValueChange={(value) => updateFilter("variantStatus", value)}
          />

          <InventoryFilterSelect
            label="Catalogue availability"
            value={filters.availability}
            options={INVENTORY_AVAILABILITY_OPTIONS}
            onValueChange={(value) => updateFilter("availability", value)}
          />

          <InventoryFilterSelect
            label="Clothing size"
            value={filters.size}
            options={INVENTORY_SIZE_OPTIONS}
            onValueChange={(value) => updateFilter("size", value)}
          />
        </div>
      </div>
    </div>
  );
}
