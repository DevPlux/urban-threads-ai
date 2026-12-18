import {
  Archive,
  Boxes,
  LockKeyhole,
  PackageCheck,
  PackageX,
  TriangleAlert,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { cn } from "@/lib/utils";

import { formatInventoryQuantity } from "../inventory.utils";

import type { InventorySummary } from "../types/inventory.types";

// ================================
// TYPES
// ================================

type StatisticTone = "default" | "success" | "warning" | "danger";

interface StatisticItem {
  label: string;

  value: number;

  description: string;

  icon: LucideIcon;

  tone: StatisticTone;
}

interface InventoryStatisticsProps {
  summary: InventorySummary;
}

// ================================
// COLOUR CONFIGURATION
// ================================

const toneStyles: Record<
  StatisticTone,
  {
    icon: string;
    value: string;
  }
> = {
  default: {
    icon: "bg-primary/10 text-primary",
    value: "text-foreground",
  },

  success: {
    icon: "bg-emerald-500/10 text-emerald-600 " + "dark:text-emerald-400",

    value: "text-emerald-600 dark:text-emerald-400",
  },

  warning: {
    icon: "bg-amber-500/10 text-amber-600 " + "dark:text-amber-400",

    value: "text-amber-600 dark:text-amber-400",
  },

  danger: {
    icon: "bg-red-500/10 text-red-600 " + "dark:text-red-400",

    value: "text-red-600 dark:text-red-400",
  },
};

// ================================
// STATISTICS
// ================================

export default function InventoryStatistics({
  summary,
}: InventoryStatisticsProps) {
  const statistics: StatisticItem[] = [
    {
      label: "Physical stock",
      value: summary.totalPhysicalStock,
      description: "All warehouse units",
      icon: Boxes,
      tone: "default",
    },
    {
      label: "Sellable stock",
      value: summary.totalSellableStock,
      description: "Available for customers",
      icon: PackageCheck,
      tone: "success",
    },
    {
      label: "Reserved stock",
      value: summary.totalWarehouseReservedStock,
      description: "Allocated inventory units",
      icon: LockKeyhole,
      tone: "default",
    },
    {
      label: "Excluded stock",
      value: summary.excludedAvailableStock,
      description: "Unreserved, excluded units",
      icon: Archive,
      tone: "default",
    },
    {
      label: "Low stock variants",
      value: summary.lowStockVariants,
      description: "Require replenishment",
      icon: TriangleAlert,
      tone: summary.lowStockVariants > 0 ? "warning" : "default",
    },
    {
      label: "Out of stock",
      value: summary.outOfStockVariants,
      description: "Active catalogue variants",
      icon: PackageX,
      tone: summary.outOfStockVariants > 0 ? "danger" : "default",
    },
  ];

  return (
    <section
      aria-label="Inventory statistics"
      className="
        grid min-w-0 grid-cols-1 gap-3
        min-[380px]:grid-cols-2
        lg:grid-cols-3
        2xl:grid-cols-6
      "
    >
      {statistics.map((item) => {
        const Icon = item.icon;

        const styles = toneStyles[item.tone];

        return (
          <Card
            key={item.label}
            className="
              min-w-0 gap-0 overflow-hidden py-0
              transition-colors hover:border-primary/25
            "
          >
            <CardContent
              className="
                flex h-full min-w-0 flex-col
                gap-4 p-4 sm:p-5
              "
            >
              <div
                className="
                  flex min-w-0 items-start
                  justify-between gap-2
                "
              >
                <span
                  className="
                    min-w-0 text-xs font-medium
                    leading-relaxed
                    text-muted-foreground
                    sm:text-sm
                  "
                >
                  {item.label}
                </span>

                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center",
                    "justify-center rounded-xl",
                    styles.icon,
                  )}
                >
                  <Icon className="size-4.5" />
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <p
                  className={cn(
                    "break-words text-2xl font-semibold",
                    "tracking-tight tabular-nums",
                    "sm:text-3xl",
                    styles.value,
                  )}
                >
                  {formatInventoryQuantity(item.value)}
                </p>

                <p
                  className="
                    text-xs leading-relaxed
                    text-muted-foreground
                  "
                >
                  {item.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
