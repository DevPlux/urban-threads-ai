import { AlertTriangle, ClipboardCheck } from "lucide-react";

import type { InventoryRecord } from "../types/inventory.types";

import type { StockAdjustmentRequest } from "../types/stock-adjustment.types";

import { getStockAdjustmentOperationLabel } from "../stock-adjustment.utils";

import type { StockAdjustmentPreview as AdjustmentPreview } from "../stock-adjustment.utils";

import { formatInventoryQuantity } from "../inventory.utils";

import StockAdjustmentIdentity from "./stock-adjustment-identity";
import StockAdjustmentPreview from "./stock-adjustment-preview";

// ================================
// PROPS
// ================================

interface StockAdjustmentConfirmationProps {
  record: InventoryRecord;

  adjustment: StockAdjustmentRequest;

  preview: AdjustmentPreview;
}

// ================================
// CONFIRMATION COMPONENT
// ================================

export default function StockAdjustmentConfirmation({
  record,
  adjustment,
  preview,
}: StockAdjustmentConfirmationProps) {
  return (
    <div className="min-w-0 space-y-5">
      {/* CONFIRMATION NOTICE */}

      <div
        className="
          flex min-w-0 items-start gap-3
          rounded-xl border
          border-amber-500/30
          bg-amber-500/5 p-4
        "
      >
        <AlertTriangle
          className="
            mt-0.5 size-5 shrink-0
            text-amber-600
            dark:text-amber-400
          "
        />

        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold">Confirm inventory adjustment</p>

          <p className="text-xs leading-relaxed text-muted-foreground">
            This operation updates warehouse stock and creates a permanent stock
            movement record. Review all information before confirming.
          </p>
        </div>
      </div>

      <StockAdjustmentIdentity record={record} />

      {/* REQUEST SUMMARY */}

      <section className="min-w-0 space-y-4 rounded-xl border p-4">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="size-4 text-primary" />

          <h3 className="text-sm font-semibold">Adjustment details</h3>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Operation</p>

            <p className="text-sm font-medium">
              {getStockAdjustmentOperationLabel(adjustment.operation)}
            </p>
          </div>

          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {adjustment.operation === "ADJUSTMENT"
                ? "Corrected quantity"
                : "Adjustment quantity"}
            </p>

            <p className="text-sm font-medium tabular-nums">
              {formatInventoryQuantity(adjustment.quantity)} units
            </p>
          </div>
        </div>

        <div className="min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground">Reason</p>

          <p className="whitespace-pre-wrap break-words text-sm">
            {adjustment.reason}
          </p>
        </div>

        {adjustment.reference && (
          <div className="min-w-0 space-y-1">
            <p className="text-xs text-muted-foreground">Reference</p>

            <p className="break-all font-mono text-sm">
              {adjustment.reference}
            </p>
          </div>
        )}
      </section>

      <StockAdjustmentPreview
        result={{
          valid: true,
          preview,
        }}
      />
    </div>
  );
}
