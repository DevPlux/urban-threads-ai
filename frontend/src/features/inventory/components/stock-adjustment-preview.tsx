import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  TriangleAlert,
  CheckCircle2,
  Calculator,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { formatInventoryQuantity } from "../inventory.utils";

import type { StockAdjustmentPreviewResult } from "../stock-adjustment.utils";

interface StockAdjustmentPreviewProps {
  result: StockAdjustmentPreviewResult | null;
}

export default function StockAdjustmentPreview({
  result,
}: StockAdjustmentPreviewProps) {
  // ================================
  // EMPTY QUANTITY
  // ================================

  if (!result) {
    return (
      <div
        className="
          flex min-w-0 items-center gap-3
          rounded-xl border border-dashed p-4
        "
      >
        <Calculator className="size-5 shrink-0 text-muted-foreground" />

        <p className="text-xs leading-relaxed text-muted-foreground">
          Enter a quantity to preview the resulting inventory changes.
        </p>
      </div>
    );
  }

  // ================================
  // INVALID ADJUSTMENT
  // ================================

  if (!result.valid) {
    return (
      <div
        role="alert"
        className="
          flex min-w-0 items-start gap-3
          rounded-xl border border-red-500/30
          bg-red-500/5 p-4
        "
      >
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-red-500" />

        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium">Invalid stock adjustment</p>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {result.message}
          </p>
        </div>
      </div>
    );
  }

  // ================================
  // VALIDATED PREVIEW
  // ================================

  const { preview } = result;

  const isIncrease = preview.quantityDelta > 0;

  const DeltaIcon = isIncrease ? ArrowUpRight : ArrowDownRight;

  const quantities = [
    {
      label: "Physical stock",
      before: preview.previousStock,
      after: preview.newStock,
    },
    {
      label: "Reserved stock",
      before: preview.reservedStock,
      after: preview.reservedStock,
    },
    {
      label: "Available stock",
      before: preview.previousAvailableStock,
      after: preview.newAvailableStock,
    },
    {
      label: "Sellable stock",
      before: preview.previousSellableStock,
      after: preview.newSellableStock,
    },
  ];

  const health = {
    AVAILABLE: {
      label: "Healthy stock",
      color: "text-emerald-600 dark:text-emerald-400",
    },

    LOW_STOCK: {
      label: "Low stock",
      color: "text-amber-600 dark:text-amber-400",
    },

    OUT_OF_STOCK: {
      label: "Out of stock",
      color: "text-red-600 dark:text-red-400",
    },
  }[preview.newStockStatus];

  return (
    <section
      aria-label="Stock adjustment preview"
      className="
        min-w-0 space-y-4 rounded-xl
        border bg-muted/20 p-3 sm:p-4
      "
    >
      {/* HEADER */}

      <div className="flex items-center gap-2">
        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />

        <h3 className="text-sm font-semibold">Adjustment preview</h3>
      </div>

      {/* QUANTITY COMPARISON */}

      <div className="min-w-0 divide-y">
        {quantities.map((item) => (
          <div
            key={item.label}
            className="
              grid min-w-0 grid-cols-1 gap-2 py-3
              sm:grid-cols-[1fr_auto]
              sm:items-center
            "
          >
            <span className="text-xs text-muted-foreground">{item.label}</span>

            <div className="flex min-w-0 items-center gap-2 sm:justify-end">
              <span className="break-all text-sm tabular-nums text-muted-foreground">
                {formatInventoryQuantity(item.before)}
              </span>

              <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />

              <span className="break-all text-sm font-semibold tabular-nums">
                {formatInventoryQuantity(item.after)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* STOCK DELTA */}

      <div
        className="
          flex min-w-0 flex-wrap items-center
          justify-between gap-2 border-t pt-3
        "
      >
        <span className="text-xs text-muted-foreground">
          Physical stock change
        </span>

        <div
          className={cn(
            "flex items-center gap-1",
            "text-sm font-semibold tabular-nums",
            isIncrease
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400",
          )}
        >
          <DeltaIcon className="size-4 shrink-0" />
          {isIncrease ? "+" : ""}
          {formatInventoryQuantity(preview.quantityDelta)} units
        </div>
      </div>

      {/* RESULTING STOCK HEALTH */}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Resulting stock health
        </span>

        <span className={cn("text-xs font-semibold", health.color)}>
          {health.label}
        </span>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Estimated using the currently loaded inventory. Final quantities are
        validated by the server.
      </p>
    </section>
  );
}
