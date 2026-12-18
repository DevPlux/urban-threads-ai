import {
  PackagePlus,
  PackageMinus,
  ClipboardCheck,
  LockKeyhole,
  LockKeyholeOpen,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type { StockMovementType } from "../types/inventory.types";

interface StockMovementBadgeProps {
  type: StockMovementType;

  className?: string;
}

const movementConfig = {
  STOCK_IN: {
    label: "Stock in",
    icon: PackagePlus,
    style:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },

  STOCK_OUT: {
    label: "Stock out",
    icon: PackageMinus,
    style: "border-rose-500/20 bg-rose-500/10 text-rose-700 dark:text-rose-400",
  },

  ADJUSTMENT: {
    label: "Stock correction",
    icon: ClipboardCheck,
    style: "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-400",
  },

  RESERVATION: {
    label: "Reservation",
    icon: LockKeyhole,
    style:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },

  RELEASE: {
    label: "Reservation release",
    icon: LockKeyholeOpen,
    style:
      "border-violet-500/20 bg-violet-500/10 text-violet-700 dark:text-violet-400",
  },
} as const;

export default function StockMovementBadge({
  type,
  className,
}: StockMovementBadgeProps) {
  const config = movementConfig[type];

  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5",
        "rounded-md border px-2 py-1",
        "text-xs font-medium",
        config.style,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" />

      <span>{config.label}</span>
    </span>
  );
}
