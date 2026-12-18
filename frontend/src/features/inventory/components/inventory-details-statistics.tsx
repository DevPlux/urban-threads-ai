import { Boxes, LockKeyhole, PackageCheck, ShoppingBag } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { cn } from "@/lib/utils";

import { formatInventoryQuantity } from "../inventory.utils";

import type { InventoryRecord } from "../types/inventory.types";

interface InventoryDetailsStatisticsProps {
  record: InventoryRecord;
}

export default function InventoryDetailsStatistics({
  record,
}: InventoryDetailsStatisticsProps) {
  const statistics = [
    {
      label: "Physical stock",
      value: record.quantity,
      description: "Total warehouse units",
      icon: Boxes,
      tone: "text-blue-600 dark:text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      label: "Reserved stock",
      value: record.reservedStock,
      description: "Allocated inventory units",
      icon: LockKeyhole,
      tone: "text-amber-600 dark:text-amber-400",
      background: "bg-amber-500/10",
    },
    {
      label: "Available stock",
      value: record.availableStock,
      description: "Unreserved warehouse units",
      icon: PackageCheck,
      tone: "text-violet-600 dark:text-violet-400",
      background: "bg-violet-500/10",
    },
    {
      label: "Sellable stock",
      value: record.sellableStock,
      description: "Units eligible for sale",
      icon: ShoppingBag,
      tone: "text-emerald-600 dark:text-emerald-400",
      background: "bg-emerald-500/10",
    },
  ];

  return (
    <section
      aria-label="Inventory stock statistics"
      className="
        grid min-w-0 grid-cols-1 gap-3
        min-[380px]:grid-cols-2
        xl:grid-cols-4
      "
    >
      {statistics.map((statistic) => {
        const Icon = statistic.icon;

        return (
          <Card key={statistic.label} className="min-w-0 overflow-hidden">
            <CardContent className="space-y-4">
              <div
                className="
                  flex min-w-0 items-start
                  justify-between gap-2
                "
              >
                <p
                  className="
                    break-words text-sm
                    font-medium text-muted-foreground
                  "
                >
                  {statistic.label}
                </p>

                <div
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-lg",
                    statistic.background,
                  )}
                >
                  <Icon className={cn("size-4", statistic.tone)} />
                </div>
              </div>

              <div className="min-w-0 space-y-1">
                <p
                  className="
                    break-all text-2xl
                    font-bold tracking-tight
                    tabular-nums sm:text-3xl
                  "
                >
                  {formatInventoryQuantity(statistic.value)}
                </p>

                <p
                  className="
                    text-xs leading-relaxed
                    text-muted-foreground
                  "
                >
                  {statistic.description}
                </p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
