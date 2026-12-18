"use client";

import { useMemo, useState, useDeferredValue } from "react";

import { LayoutGrid, List, Monitor, Table2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { useResponsiveView } from "@/hooks/use-responsive-view";

import { useAuth } from "@/features/auth/context/auth-context";

import { PERMISSIONS } from "@/config/permissions";

import {
  DEFAULT_INVENTORY_FILTERS,
  filterAndSortInventory,
  formatInventoryQuantity,
  getInventoryCategories,
  getInventoryActiveFilterCount,
} from "../inventory.utils";

import type {
  InventoryRecord,
  InventoryFilters,
  InventoryStockFilter,
} from "../types/inventory.types";

import InventoryGrid from "./inventory-grid";

import InventoryTable from "./inventory-table";

import InventoryQuickFilters from "./inventory-quick-filters";

import InventoryFilterToolbar from "./inventory-filter-toolbar";

import InventoryEmptyState from "./inventory-empty-state";

import StockAdjustmentDialog from "./stock-adjustment-dialog";

// ================================
// PROPS
// ================================

interface InventoryRecordsProps {
  records: InventoryRecord[];
}

// ================================
// INVENTORY RECORDS
// ================================

export default function InventoryRecords({ records }: InventoryRecordsProps) {
  // ================================
  // AUTHENTICATION & PERMISSIONS
  // ================================

  const { user, isAuthenticated, isLoggingOut, can } = useAuth();

  const canManage =
    isAuthenticated &&
    !isLoggingOut &&
    user?.role === "OWNER" &&
    can(PERMISSIONS.INVENTORY_MANAGE);

  // ================================
  // FILTER STATE
  // ================================

  const [filters, setFilters] = useState<InventoryFilters>({
    ...DEFAULT_INVENTORY_FILTERS,
  });

  // ================================
  // STOCK ADJUSTMENT STATE
  // ================================

  const [selectedInventory, setSelectedInventory] =
    useState<InventoryRecord | null>(null);

  // ================================
  // RESPONSIVE VIEW
  // ================================

  const { viewMode, setViewMode, resetViewMode, isAutomatic, isDesktop } =
    useResponsiveView();

  // ================================
  // DEFERRED SEARCH
  // ================================

  const deferredSearch = useDeferredValue(filters.search);

  const isSearchPending = deferredSearch !== filters.search;

  // ================================
  // CATEGORY OPTIONS
  // ================================

  const categories = useMemo(() => getInventoryCategories(records), [records]);

  // ================================
  // FILTERED RECORDS
  // ================================

  const filteredRecords = useMemo(
    () =>
      filterAndSortInventory(records, {
        ...filters,
        search: deferredSearch,
      }),
    [records, filters, deferredSearch],
  );

  const activeFilterCount = getInventoryActiveFilterCount(filters);

  // ================================
  // FILTER EVENT HANDLERS
  // ================================

  const handleResetFilters = () => {
    setFilters({
      ...DEFAULT_INVENTORY_FILTERS,
    });
  };

  const handleQuickFilterChange = (stockStatus: InventoryStockFilter) => {
    setFilters((previous) => ({
      ...previous,
      stockStatus,
    }));
  };

  // ================================
  // OPEN STOCK ADJUSTMENT
  // ================================

  const handleAdjustStock = (record: InventoryRecord) => {
    if (!canManage || selectedInventory) {
      return;
    }

    // Resolve the selected record from the
    // latest available inventory overview.

    const currentRecord = records.find((item) => item.id === record.id);

    if (!currentRecord) {
      return;
    }

    setSelectedInventory(currentRecord);
  };

  // ================================
  // CLOSE STOCK ADJUSTMENT
  // ================================

  const handleAdjustmentOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedInventory(null);
    }
  };

  // ================================
  // RENDER
  // ================================

  return (
    <>
      <Card className="min-w-0 overflow-hidden">
        <CardHeader>
          <div
            className="
              flex min-w-0 flex-col gap-4
              xl:flex-row xl:items-start
              xl:justify-between
            "
          >
            {/* SECTION INFORMATION */}

            <div className="min-w-0 space-y-1">
              <CardTitle>Inventory records</CardTitle>

              <CardDescription>
                {canManage
                  ? "Search, monitor and manage individual product variant stock levels."
                  : "Search and monitor individual product variant stock levels."}
              </CardDescription>

              <p className="pt-1 text-xs text-muted-foreground">
                {formatInventoryQuantity(records.length)} total inventory
                records
              </p>
            </div>

            {/* VIEW CONTROLS */}

            <div
              className="
                flex min-w-0 flex-wrap
                items-center gap-2
              "
            >
              <div
                role="group"
                aria-label="Inventory view mode"
                className="
                  inline-flex items-center
                  gap-1 rounded-lg border
                  bg-muted/40 p-1
                "
              >
                <Button
                  type="button"
                  size="sm"
                  variant={viewMode === "table" ? "secondary" : "ghost"}
                  aria-pressed={viewMode === "table"}
                  onClick={() => setViewMode("table")}
                  className="gap-1.5"
                >
                  {isDesktop ? (
                    <Table2 className="size-4" />
                  ) : (
                    <List className="size-4" />
                  )}

                  <span>{isDesktop ? "Table" : "List"}</span>
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  aria-pressed={viewMode === "grid"}
                  onClick={() => setViewMode("grid")}
                  className="gap-1.5"
                >
                  <LayoutGrid className="size-4" />

                  <span>Grid</span>
                </Button>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetViewMode}
                disabled={isAutomatic}
                className="gap-1.5"
              >
                <Monitor className="size-4" />

                {isAutomatic ? "Auto" : "Reset view"}
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="min-w-0 space-y-5">
          {/* QUICK FILTERS */}

          <InventoryQuickFilters
            records={records}
            value={filters.stockStatus}
            onChange={handleQuickFilterChange}
          />

          {/* ADVANCED FILTER TOOLBAR */}

          <InventoryFilterToolbar
            filters={filters}
            categories={categories}
            onFiltersChange={setFilters}
          />

          {/* RESULTS INFORMATION */}

          <div
            className="
              flex min-w-0 flex-wrap
              items-center justify-between
              gap-2 border-y py-3
            "
          >
            <p
              aria-live="polite"
              className="
                text-xs leading-relaxed
                text-muted-foreground
                sm:text-sm
              "
            >
              Showing{" "}
              <span className="font-semibold text-foreground">
                {formatInventoryQuantity(filteredRecords.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-foreground">
                {formatInventoryQuantity(records.length)}
              </span>{" "}
              records
              {isSearchPending && <span> · Updating...</span>}
            </p>

            {activeFilterCount > 0 && (
              <span
                className="
                  rounded-md bg-primary/10
                  px-2 py-1 text-xs
                  font-medium text-primary
                "
              >
                {activeFilterCount} active{" "}
                {activeFilterCount === 1 ? "filter" : "filters"}
              </span>
            )}
          </div>

          {/* FILTERED INVENTORY RESULTS */}

          <div
            aria-busy={isSearchPending}
            className="
              min-w-0 transition-opacity
              motion-reduce:transition-none
            "
            style={{
              opacity: isSearchPending ? 0.65 : 1,
            }}
          >
            {filteredRecords.length === 0 ? (
              <InventoryEmptyState
                hasRecords={records.length > 0}
                onReset={handleResetFilters}
              />
            ) : viewMode === "table" ? (
              <InventoryTable
                records={filteredRecords}
                canManage={canManage}
                onAdjustStock={handleAdjustStock}
                actionsDisabled={selectedInventory !== null || isSearchPending}
              />
            ) : (
              <InventoryGrid
                records={filteredRecords}
                canManage={canManage}
                onAdjustStock={handleAdjustStock}
                actionsDisabled={selectedInventory !== null || isSearchPending}
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* CENTRALIZED STOCK ADJUSTMENT DIALOG */}

      {selectedInventory && (
        <StockAdjustmentDialog
          key={selectedInventory.id}
          record={selectedInventory}
          open={true}
          onOpenChange={handleAdjustmentOpenChange}
        />
      )}
    </>
  );
}
