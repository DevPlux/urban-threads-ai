"use client";

import { useMemo } from "react";

import { History } from "lucide-react";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import {
  buildStockHistory,
  formatSignedQuantity,
} from "../stock-movement.utils";

import type { StockHistoryPoint } from "../stock-movement.utils";

import {
  formatInventoryDate,
  formatInventoryQuantity,
} from "../inventory.utils";

import type { StockMovement } from "../types/inventory.types";

// ================================
// CUSTOM TOOLTIP
// ================================

interface StockHistoryTooltipProps {
  active?: boolean;

  payload?: ReadonlyArray<{
    payload?: StockHistoryPoint;
  }>;
}

function StockHistoryTooltip({ active, payload }: StockHistoryTooltipProps) {
  const point = payload?.[0]?.payload;

  if (!active || !point) {
    return null;
  }

  return (
    <div
      className="
        max-w-56 space-y-2 rounded-xl
        border bg-popover p-3
        text-popover-foreground shadow-lg
      "
    >
      <p className="text-sm font-semibold">{point.movement}</p>

      {point.sequence > 0 && (
        <p className="text-xs text-muted-foreground">
          {formatInventoryDate(point.timestamp)}
        </p>
      )}

      <div className="flex justify-between gap-4 text-xs">
        <span className="text-muted-foreground">Physical stock</span>

        <span className="font-semibold tabular-nums">
          {formatInventoryQuantity(point.quantity)}
        </span>
      </div>

      {point.sequence > 0 && (
        <div className="flex justify-between gap-4 text-xs">
          <span className="text-muted-foreground">Change</span>

          <span className="font-semibold tabular-nums">
            {formatSignedQuantity(point.quantityDelta)}
          </span>
        </div>
      )}
    </div>
  );
}

// ================================
// STOCK HISTORY CHART
// ================================

interface StockHistoryChartProps {
  movements: StockMovement[];
}

export default function StockHistoryChart({
  movements,
}: StockHistoryChartProps) {
  const data = useMemo(() => buildStockHistory(movements), [movements]);

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <CardTitle>Historical physical stock</CardTitle>

        <CardDescription>
          Recorded physical inventory quantities across warehouse movements.
        </CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 space-y-4">
        {data.length === 0 ? (
          <div
            className="
              flex min-h-64 flex-col
              items-center justify-center
              gap-3 rounded-xl border
              border-dashed p-4 text-center
            "
          >
            <History className="size-9 text-muted-foreground" />

            <p className="font-medium">No historical stock data</p>

            <p className="max-w-sm text-sm text-muted-foreground">
              The chart will become available when stock movements are recorded.
            </p>
          </div>
        ) : (
          <>
            <div
              className="
                h-[260px] w-full min-w-0
                sm:h-[320px]
                lg:h-[360px]
              "
            >
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={data}
                  margin={{
                    top: 12,
                    right: 16,
                    bottom: 8,
                    left: 0,
                  }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="var(--border)"
                    strokeDasharray="4 4"
                  />

                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    minTickGap={24}
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                  />

                  <YAxis
                    allowDecimals={false}
                    domain={[0, "auto"]}
                    width={48}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fontSize: 11,
                      fill: "var(--muted-foreground)",
                    }}
                  />

                  <Tooltip
                    content={<StockHistoryTooltip />}
                    cursor={{
                      stroke: "var(--muted-foreground)",
                      strokeDasharray: "4 4",
                    }}
                  />

                  <Line
                    type="stepAfter"
                    dataKey="quantity"
                    name="Physical stock"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    dot={data.length <= 20}
                    activeDot={{ r: 5 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="size-2.5 rounded-full bg-primary" />

              <span className="text-xs text-muted-foreground">
                Physical stock quantity
              </span>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Each point represents a recorded stock movement. Opening stock is
              the quantity before the earliest retrieved movement. The
              horizontal axis represents movement sequence, not elapsed time.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
