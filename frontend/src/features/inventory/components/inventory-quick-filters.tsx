"use client";

import { Boxes, CheckCircle2, TriangleAlert, PackageX } from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import {
  formatInventoryQuantity,
  getInventoryQuickFilterCounts,
} from "../inventory.utils";

import type {
  InventoryRecord,
  InventoryStockFilter,
} from "../types/inventory.types";

interface InventoryQuickFiltersProps {
  records: InventoryRecord[];

  value: InventoryStockFilter;

  onChange: (value: InventoryStockFilter) => void;
}

const quickFilters = [
  {
    value: "ALL",
    label: "All records",
    icon: Boxes,
    color: "text-muted-foreground",
  },
  {
    value: "AVAILABLE",
    label: "Healthy",
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
  },
  {
    value: "LOW_STOCK",
    label: "Low stock",
    icon: TriangleAlert,
    color: "text-amber-600 dark:text-amber-400",
  },
  {
    value: "OUT_OF_STOCK",
    label: "Out of stock",
    icon: PackageX,
    color: "text-red-600 dark:text-red-400",
  },
] as const;

export default function InventoryQuickFilters({
  records,
  value,
  onChange,
}: InventoryQuickFiltersProps) {
  const counts = getInventoryQuickFilterCounts(records);

  return (
    <div className="min-w-0 space-y-2">
      <p className="text-xs text-muted-foreground">Warehouse stock health</p>

      <div
        role="group"
        aria-label="Quick stock filters"
        className="
          grid min-w-0 grid-cols-1 gap-2
          min-[380px]:grid-cols-2
          md:flex md:flex-wrap
        "
      >
        {quickFilters.map((filter) => {
          const Icon = filter.icon;

          const isSelected = value === filter.value;

          return (
            <Button
              key={filter.value}
              type="button"
              variant="outline"
              aria-pressed={isSelected}
              onClick={() => onChange(filter.value)}
              className={cn(
                "h-auto min-w-0 justify-start",
                "gap-2 px-3 py-2 text-xs",
                "whitespace-normal",
                isSelected && "border-primary/50 bg-primary/10",
              )}
            >
              <Icon className={cn("size-4 shrink-0", filter.color)} />

              <span className="min-w-0 flex-1 text-left">{filter.label}</span>

              <span
                className="
                  shrink-0 rounded-md bg-muted
                  px-1.5 py-0.5 tabular-nums
                  text-muted-foreground
                "
              >
                {formatInventoryQuantity(counts[filter.value])}
              </span>
            </Button>
          );
        })}
      </div>
    </div>
  );
}
