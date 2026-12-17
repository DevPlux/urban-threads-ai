import { cn } from "@/lib/utils";

import { formatInventoryQuantity } from "../inventory.utils";

import type { InventoryRecord } from "../types/inventory.types";

interface InventoryQuantitiesProps {
  record: InventoryRecord;
  className?: string;
}

export default function InventoryQuantities({
  record,
  className,
}: InventoryQuantitiesProps) {
  const quantities = [
    {
      label: "Physical",
      value: record.quantity,
      styles: "text-foreground",
    },
    {
      label: "Reserved",
      value: record.reservedStock,
      styles:
        record.reservedStock > 0
          ? "text-amber-600 dark:text-amber-400"
          : "text-muted-foreground",
    },
    {
      label: "Available",
      value: record.availableStock,
      styles: "text-foreground",
    },
    {
      label: "Sellable",
      value: record.sellableStock,
      styles:
        record.sellableStock > 0
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-muted-foreground",
    },
  ];

  return (
    <div className={cn("grid min-w-0 grid-cols-2 gap-2", className)}>
      {quantities.map((item) => (
        <div
          key={item.label}
          className="
            min-w-0 rounded-lg
            bg-muted/50 p-3
          "
        >
          <p
            className="
              text-xs text-muted-foreground
            "
          >
            {item.label}
          </p>

          <p
            className={cn(
              "mt-1 break-words text-xl",
              "font-semibold tabular-nums",
              item.styles,
            )}
          >
            {formatInventoryQuantity(item.value)}
          </p>
        </div>
      ))}
    </div>
  );
}
