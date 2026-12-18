"use client";

import { PackagePlus, PackageMinus, ClipboardPen } from "lucide-react";

import { cn } from "@/lib/utils";

import type { StockAdjustmentOperation } from "../types/stock-adjustment.types";

interface StockOperationSelectorProps {
  value: StockAdjustmentOperation;

  onChange: (value: StockAdjustmentOperation) => void;

  disabled?: boolean;
}

const operations = [
  {
    value: "STOCK_IN",
    label: "Stock in",
    description: "Add units",
    icon: PackagePlus,
    color: "text-emerald-600 dark:text-emerald-400",
    selected: "border-emerald-500/50 bg-emerald-500/5",
  },
  {
    value: "STOCK_OUT",
    label: "Stock out",
    description: "Remove units",
    icon: PackageMinus,
    color: "text-red-600 dark:text-red-400",
    selected: "border-red-500/50 bg-red-500/5",
  },
  {
    value: "ADJUSTMENT",
    label: "Correction",
    description: "Set actual stock",
    icon: ClipboardPen,
    color: "text-primary",
    selected: "border-primary/50 bg-primary/5",
  },
] as const;

export default function StockOperationSelector({
  value,
  onChange,
  disabled = false,
}: StockOperationSelectorProps) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="text-sm font-medium">Stock operation</legend>

      <div
        className="
          grid min-w-0 grid-cols-1 gap-2
          min-[420px]:grid-cols-3
        "
      >
        {operations.map((operation) => {
          const Icon = operation.icon;

          const isSelected = value === operation.value;

          return (
            <button
              key={operation.value}
              type="button"
              disabled={disabled}
              aria-pressed={isSelected}
              onClick={() => onChange(operation.value)}
              className={cn(
                "flex min-w-0 items-center gap-3",
                "rounded-xl border p-3 text-left",
                "transition-colors",
                "hover:bg-muted/50",
                "focus-visible:outline-none",
                "focus-visible:ring-2",
                "focus-visible:ring-ring",
                "disabled:pointer-events-none",
                "disabled:opacity-50",
                "min-[420px]:flex-col",
                "min-[420px]:items-start",
                isSelected && operation.selected,
              )}
            >
              <Icon className={cn("size-5 shrink-0", operation.color)} />

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-medium">{operation.label}</p>

                <p className="text-xs text-muted-foreground">
                  {operation.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
