import { Boxes, Info } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { formatInventoryQuantity } from "../inventory.utils";

import type { InventorySummary } from "../types/inventory.types";

// ================================
// PROPS
// ================================

interface WarehouseStockDistributionProps {
  summary: InventorySummary;
}

// ================================
// DISTRIBUTION CHART
// ================================

export default function WarehouseStockDistribution({
  summary,
}: WarehouseStockDistributionProps) {
  const total = summary.totalPhysicalStock;

  const segments = [
    {
      label: "Sellable stock",
      description: "Available for customers",
      value: summary.totalSellableStock,
      color: "bg-emerald-500",
    },
    {
      label: "Reserved stock",
      description: "Allocated warehouse units",
      value: summary.totalWarehouseReservedStock,
      color: "bg-amber-500",
    },
    {
      label: "Excluded stock",
      description: "Unreserved, excluded units",
      value: summary.excludedAvailableStock,
      color: "bg-slate-400 dark:bg-slate-500",
    },
  ].map((segment) => ({
    ...segment,

    percentage: total > 0 ? (segment.value / total) * 100 : 0,
  }));

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div
            className="
              flex size-10 shrink-0 items-center
              justify-center rounded-xl
              bg-primary/10 text-primary
            "
          >
            <Boxes className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <CardTitle>Warehouse distribution</CardTitle>

            <CardDescription>Physical stock allocation</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 space-y-6">
        {/* TOTAL */}

        <div className="space-y-1">
          <p
            className="
              break-words text-3xl font-semibold
              tracking-tight tabular-nums
              sm:text-4xl
            "
          >
            {formatInventoryQuantity(total)}
          </p>

          <p className="text-sm text-muted-foreground">Total physical units</p>
        </div>

        {/* DISTRIBUTION BAR */}

        <div
          role="img"
          aria-label={segments
            .map((segment) => `${segment.label}: ${segment.value}`)
            .join(", ")}
          className="
            flex h-5 w-full overflow-hidden
            rounded-full bg-muted
          "
        >
          {segments.map((segment) => (
            <div
              key={segment.label}
              className={`
                h-full transition-all duration-500
                motion-reduce:transition-none
                ${segment.color}
              `}
              style={{
                width: `${segment.percentage}%`,
              }}
            />
          ))}
        </div>

        {/* DISTRIBUTION LEGEND */}

        <div className="space-y-4">
          {segments.map((segment) => (
            <div
              key={segment.label}
              className="
                flex min-w-0 items-start
                justify-between gap-3
              "
            >
              <div
                className="
                  flex min-w-0 items-start gap-2.5
                "
              >
                <span
                  className={`
                    mt-1.5 size-2.5 shrink-0
                    rounded-full ${segment.color}
                  `}
                />

                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium">{segment.label}</p>

                  <p
                    className="
                      text-xs leading-relaxed
                      text-muted-foreground
                    "
                  >
                    {segment.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <p
                  className="
                    text-sm font-semibold
                    tabular-nums
                  "
                >
                  {formatInventoryQuantity(segment.value)}
                </p>

                <p
                  className="
                    text-xs tabular-nums
                    text-muted-foreground
                  "
                >
                  {segment.percentage.toFixed(1)}%
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* INFORMATION */}

        <div
          className="
            flex items-start gap-2 rounded-lg
            bg-muted/50 p-3
          "
        >
          <Info
            className="
              mt-0.5 size-4 shrink-0
              text-muted-foreground
            "
          />

          <p
            className="
              text-xs leading-relaxed
              text-muted-foreground
            "
          >
            Inactive and archived products remain part of physical inventory but
            cannot be sold until their catalogue status permits it.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
