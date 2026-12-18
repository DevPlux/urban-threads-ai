import { Activity, PackageCheck } from "lucide-react";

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

interface InventoryStockHealthProps {
  summary: InventorySummary;
}

// ================================
// CHART CONSTANTS
// ================================

const RADIUS = 54;

const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

// ================================
// STOCK HEALTH CHART
// ================================

export default function InventoryStockHealth({
  summary,
}: InventoryStockHealthProps) {
  const total = summary.activeVariants;

  const segments = [
    {
      label: "Healthy stock",
      value: summary.availableVariants,
      color: "#10b981",
    },
    {
      label: "Low stock",
      value: summary.lowStockVariants,
      color: "#f59e0b",
    },
    {
      label: "Out of stock",
      value: summary.outOfStockVariants,
      color: "#ef4444",
    },
  ];

  let accumulatedLength = 0;

  const chartSegments = segments.map((segment) => {
    const percentage = total > 0 ? segment.value / total : 0;

    const length = percentage * CIRCUMFERENCE;

    const offset = accumulatedLength;

    accumulatedLength += length;

    return {
      ...segment,
      percentage,
      length,
      offset,
    };
  });

  const sellablePercentage =
    total > 0 ? (summary.sellableVariants / total) * 100 : 0;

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
            <Activity className="size-5" />
          </div>

          <div className="min-w-0 space-y-1">
            <CardTitle>Stock health</CardTitle>

            <CardDescription>Active catalogue variants</CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent className="min-w-0 space-y-6">
        <div
          className="
            grid min-w-0 grid-cols-1 items-center
            gap-6 sm:grid-cols-[160px_minmax(0,1fr)]
            lg:grid-cols-1
            xl:grid-cols-[160px_minmax(0,1fr)]
          "
        >
          {/* DONUT CHART */}

          <div
            className="
              relative mx-auto aspect-square
              w-full max-w-40
            "
          >
            <svg
              viewBox="0 0 140 140"
              role="img"
              aria-label={segments
                .map((segment) => `${segment.label}: ${segment.value}`)
                .join(", ")}
              className="size-full"
            >
              <circle
                cx="70"
                cy="70"
                r={RADIUS}
                fill="none"
                stroke="currentColor"
                strokeWidth="14"
                className="text-muted"
              />

              {chartSegments
                .filter((segment) => segment.value > 0)
                .map((segment) => (
                  <circle
                    key={segment.label}
                    cx="70"
                    cy="70"
                    r={RADIUS}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth="14"
                    strokeDasharray={
                      `${segment.length} ` +
                      `${Math.max(0, CIRCUMFERENCE - segment.length)}`
                    }
                    strokeDashoffset={-segment.offset}
                    transform="rotate(-90 70 70)"
                  />
                ))}
            </svg>

            {/* CENTRE LABEL */}

            <div
              className="
                pointer-events-none absolute inset-0
                flex flex-col items-center
                justify-center
              "
            >
              <span
                className="
                  text-3xl font-semibold
                  tracking-tight tabular-nums
                "
              >
                {formatInventoryQuantity(total)}
              </span>

              <span
                className="
                  text-xs text-muted-foreground
                "
              >
                Active variants
              </span>
            </div>
          </div>

          {/* CHART LEGEND */}

          <div className="min-w-0 space-y-4">
            {chartSegments.map((segment) => (
              <div
                key={segment.label}
                className="
                  flex min-w-0 items-center
                  justify-between gap-2
                "
              >
                <div
                  className="
                    flex min-w-0 items-center gap-2
                  "
                >
                  <span
                    className="
                      size-2.5 shrink-0 rounded-full
                    "
                    style={{
                      backgroundColor: segment.color,
                    }}
                  />

                  <span className="text-sm">{segment.label}</span>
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
                    {(segment.percentage * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SELLABLE VARIANTS */}

        <div
          className="
            flex min-w-0 items-center gap-3
            rounded-xl border border-emerald-500/20
            bg-emerald-500/5 p-3 sm:p-4
          "
        >
          <PackageCheck
            className="
              size-5 shrink-0 text-emerald-600
              dark:text-emerald-400
            "
          />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Sellable variants</p>

            <p
              className="
                text-xs leading-relaxed
                text-muted-foreground
              "
            >
              {summary.sellableVariants} of {total} active variants have
              available stock.
            </p>
          </div>

          <span
            className="
              shrink-0 text-lg font-semibold
              tabular-nums text-emerald-600
              dark:text-emerald-400
            "
          >
            {sellablePercentage.toFixed(1)}%
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
