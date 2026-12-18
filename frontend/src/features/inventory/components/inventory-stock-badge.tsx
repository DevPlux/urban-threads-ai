import { CheckCircle2, TriangleAlert, PackageX } from "lucide-react";

import { cn } from "@/lib/utils";

import type { InventoryStockStatus } from "../types/inventory.types";

import { getInventoryStockStatusLabel } from "../inventory.utils";

interface InventoryStockBadgeProps {
  status: InventoryStockStatus;
  className?: string;
}

const statusConfig = {
  AVAILABLE: {
    icon: CheckCircle2,
    styles:
      "border-emerald-500/20 bg-emerald-500/10 " +
      "text-emerald-700 dark:text-emerald-400",
  },

  LOW_STOCK: {
    icon: TriangleAlert,
    styles:
      "border-amber-500/20 bg-amber-500/10 " +
      "text-amber-700 dark:text-amber-400",
  },

  OUT_OF_STOCK: {
    icon: PackageX,
    styles:
      "border-red-500/20 bg-red-500/10 " + "text-red-700 dark:text-red-400",
  },
};

export default function InventoryStockBadge({
  status,
  className,
}: InventoryStockBadgeProps) {
  const config = statusConfig[status];

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5",
        "rounded-md border px-2 py-1",
        "text-xs font-medium",
        config.styles,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" />

      <span>{getInventoryStockStatusLabel(status)}</span>
    </span>
  );
}
