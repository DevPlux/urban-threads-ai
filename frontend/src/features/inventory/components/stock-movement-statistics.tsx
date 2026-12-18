import {
  PackagePlus,
  PackageMinus,
  ClipboardCheck,
  ArrowLeftRight,
  LockKeyhole,
  LockKeyholeOpen,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { cn } from "@/lib/utils";

import {
  getStockMovementStatistics,
  formatSignedQuantity,
} from "../stock-movement.utils";

import { formatInventoryQuantity } from "../inventory.utils";

import type { StockMovement } from "../types/inventory.types";

interface StockMovementStatisticsProps {
  movements: StockMovement[];
}

export default function StockMovementStatistics({
  movements,
}: StockMovementStatisticsProps) {
  const statistics = getStockMovementStatistics(movements);

  const items = [
    {
      label: "Stock received",
      value: statistics.stockReceived,
      icon: PackagePlus,
      color: "text-emerald-600 dark:text-emerald-400",
      background: "bg-emerald-500/10",
    },
    {
      label: "Stock removed",
      value: -statistics.stockRemoved,
      icon: PackageMinus,
      color: "text-rose-600 dark:text-rose-400",
      background: "bg-rose-500/10",
    },
    {
      label: "Net correction",
      value: statistics.correctionDelta,
      icon: ClipboardCheck,
      color: "text-blue-600 dark:text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      label: "Net physical change",
      value: statistics.netPhysicalChange,
      icon: ArrowLeftRight,
      color: "text-violet-600 dark:text-violet-400",
      background: "bg-violet-500/10",
    },
    {
      label: "Units reserved",
      value: statistics.reservedUnits,
      icon: LockKeyhole,
      color: "text-amber-600 dark:text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      label: "Units released",
      value: -statistics.releasedUnits,
      icon: LockKeyholeOpen,
      color: "text-sky-600 dark:text-sky-400",
      background: "bg-sky-500/10",
    },
  ];

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Stock movement analytics</CardTitle>

        <CardDescription>
          Summary of {formatInventoryQuantity(statistics.totalMovements)}{" "}
          retrieved inventory movements.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <div
          className="
            grid min-w-0 grid-cols-1 gap-3
            min-[380px]:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-6
          "
        >
          {items.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="
                  min-w-0 space-y-3
                  rounded-xl border p-3 sm:p-4
                "
              >
                <div
                  className={cn(
                    "flex size-9 items-center justify-center rounded-lg",
                    item.background,
                  )}
                >
                  <Icon className={cn("size-4", item.color)} />
                </div>

                <p className="text-xs text-muted-foreground">{item.label}</p>

                <p
                  className={cn(
                    "break-all text-xl font-bold tabular-nums sm:text-2xl",
                    item.color,
                  )}
                >
                  {formatSignedQuantity(item.value)}
                </p>

                <p className="text-xs text-muted-foreground">Units</p>
              </div>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          These statistics represent the retrieved movement history, not
          necessarily all historical warehouse transactions.
        </p>
      </CardContent>
    </Card>
  );
}
