import { Package } from "lucide-react";

import ProductImage from "@/features/products/components/product-image";

import { formatInventoryQuantity } from "../inventory.utils";

import type { InventoryRecord } from "../types/inventory.types";

interface StockAdjustmentIdentityProps {
  record: InventoryRecord;
}

export default function StockAdjustmentIdentity({
  record,
}: StockAdjustmentIdentityProps) {
  const statistics = [
    {
      label: "Physical",
      value: record.quantity,
    },
    {
      label: "Reserved",
      value: record.reservedStock,
    },
    {
      label: "Available",
      value: record.availableStock,
    },
    {
      label: "Sellable",
      value: record.sellableStock,
    },
  ];

  return (
    <div className="min-w-0 space-y-4 rounded-xl border p-3 sm:p-4">
      {/* PRODUCT IDENTITY */}

      <div className="flex min-w-0 items-center gap-3">
        <ProductImage
          imageUrl={record.imageUrl}
          name={record.productName}
          className="size-14 shrink-0 rounded-lg sm:size-16"
        />

        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="break-words text-sm font-semibold sm:text-base">
            {record.productName}
          </h3>

          <p className="break-all font-mono text-xs text-muted-foreground">
            {record.sku}
          </p>

          <p className="text-xs text-muted-foreground">
            {record.color} · {record.size}
          </p>
        </div>
      </div>

      {/* CURRENT QUANTITIES */}

      <div
        className="
          grid min-w-0 grid-cols-2 gap-2
          sm:grid-cols-4
        "
      >
        {statistics.map((item) => (
          <div
            key={item.label}
            className="
              min-w-0 rounded-lg bg-muted/50
              p-2.5 sm:p-3
            "
          >
            <p className="text-xs text-muted-foreground">{item.label}</p>

            <p className="mt-1 break-all text-lg font-semibold tabular-nums">
              {formatInventoryQuantity(item.value)}
            </p>
          </div>
        ))}
      </div>

      {/* EXCLUDED CATALOGUE NOTICE */}

      {!record.isCatalogueActive && (
        <div
          className="
            flex items-start gap-2 rounded-lg
            border border-amber-500/20
            bg-amber-500/5 p-3
          "
        >
          <Package
            className="
              mt-0.5 size-4 shrink-0
              text-amber-600 dark:text-amber-400
            "
          />

          <p className="text-xs leading-relaxed text-muted-foreground">
            This inventory is excluded from the active catalogue. Adjusting
            physical stock will not reactivate the product or variant.
          </p>
        </div>
      )}
    </div>
  );
}
