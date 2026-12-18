"use client";

import { Search, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type {
  StockMovementFilters,
  StockMovementFilter,
  StockMovementSortOption,
} from "../types/inventory.types";

interface StockMovementFilterToolbarProps {
  filters: StockMovementFilters;

  onFiltersChange: (filters: StockMovementFilters) => void;

  onReset: () => void;
}

const movementOptions: {
  value: StockMovementFilter;
  label: string;
}[] = [
  { value: "ALL", label: "All movements" },
  { value: "STOCK_IN", label: "Stock in" },
  { value: "STOCK_OUT", label: "Stock out" },
  { value: "ADJUSTMENT", label: "Stock correction" },
  { value: "RESERVATION", label: "Reservation" },
  { value: "RELEASE", label: "Reservation release" },
];

const sortOptions: {
  value: StockMovementSortOption;
  label: string;
}[] = [
  { value: "NEWEST", label: "Newest first" },
  { value: "OLDEST", label: "Oldest first" },
  {
    value: "QUANTITY_ASC",
    label: "Physical change: Low to high",
  },
  {
    value: "QUANTITY_DESC",
    label: "Physical change: High to low",
  },
];

export default function StockMovementFilterToolbar({
  filters,
  onFiltersChange,
  onReset,
}: StockMovementFilterToolbarProps) {
  const hasChanges =
    filters.search !== "" ||
    filters.type !== "ALL" ||
    filters.sort !== "NEWEST";

  return (
    <div className="min-w-0 space-y-4">
      {/* SEARCH */}

      <div className="min-w-0 space-y-2">
        <Label htmlFor="movement-search">Search movements</Label>

        <div className="relative min-w-0">
          <Search
            className="
              pointer-events-none absolute
              left-3 top-1/2 size-4
              -translate-y-1/2
              text-muted-foreground
            "
          />

          <Input
            id="movement-search"
            value={filters.search}
            placeholder="Search reason, reference or movement..."
            onChange={(event) =>
              onFiltersChange({
                ...filters,
                search: event.target.value,
              })
            }
            className="h-10 min-w-0 pl-9 pr-10"
          />

          {filters.search && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Clear movement search"
              onClick={() =>
                onFiltersChange({
                  ...filters,
                  search: "",
                })
              }
              className="
                absolute right-1 top-1/2
                size-8 -translate-y-1/2
              "
            >
              <X className="size-4" />
            </Button>
          )}
        </div>
      </div>

      {/* FILTER AND SORT */}

      <div
        className="
          grid min-w-0 grid-cols-1
          items-end gap-3
          sm:grid-cols-2
          xl:grid-cols-[1fr_1fr_auto]
        "
      >
        <div className="min-w-0 space-y-2">
          <Label htmlFor="movement-type">Movement type</Label>

          <Select
            value={filters.type}
            onValueChange={(value) => {
              const option = movementOptions.find(
                (item) => item.value === value,
              );

              if (option) {
                onFiltersChange({
                  ...filters,
                  type: option.value,
                });
              }
            }}
          >
            <SelectTrigger id="movement-type" className="h-10 w-full min-w-0">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {movementOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="min-w-0 space-y-2">
          <Label htmlFor="movement-sort">Sort by</Label>

          <Select
            value={filters.sort}
            onValueChange={(value) => {
              const option = sortOptions.find((item) => item.value === value);

              if (option) {
                onFiltersChange({
                  ...filters,
                  sort: option.value,
                });
              }
            }}
          >
            <SelectTrigger id="movement-sort" className="h-10 w-full min-w-0">
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          variant="outline"
          disabled={!hasChanges}
          onClick={onReset}
          className="
            h-10 w-full gap-2
            sm:col-span-2
            xl:col-span-1 xl:w-auto
          "
        >
          <RotateCcw className="size-4" />
          Reset filters
        </Button>
      </div>
    </div>
  );
}
