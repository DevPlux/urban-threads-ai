"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/card";

import type { DashboardOverview } from "../dashboard.types";

import { formatNumber, getCategoryStockData } from "../utils/dashboard.utils";

// ================================
// COMPONENT PROPS
// ================================

interface CategoryStockChartProps {
  overview: DashboardOverview;
}

// ================================
// CATEGORY STOCK CHART
// ================================

export default function CategoryStockChart({
  overview,
}: CategoryStockChartProps) {
  const data = getCategoryStockData(overview);

  const totalStock = data.reduce(
    (sum, category) => sum + category.availableStock,
    0,
  );

  const unknownVariants = data.reduce(
    (sum, category) => sum + category.unknownStockVariants,
    0,
  );

  const chartHeight = Math.max(230, data.length * 52);

  return (
    <Card
      className="
                min-w-0 gap-0
                rounded-2xl p-4
                shadow-sm sm:p-6
            "
    >
      {/* HEADER */}

      <div className="space-y-1">
        <h2 className="text-lg font-semibold">Stock by category</h2>

        <p className="text-sm text-muted-foreground">
          Available inventory across product categories
        </p>
      </div>

      {/* TOTAL STOCK */}

      <div className="mt-5">
        <p
          className="
                        text-3xl font-semibold
                        tracking-tight tabular-nums
                    "
        >
          {formatNumber(totalStock)}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Known available units in active catalogue
        </p>
      </div>

      {/* CHART */}

      {data.length > 0 ? (
        <div className="mt-5 max-h-[400px] min-w-0 overflow-y-auto">
          <div className="min-w-0" style={{ height: chartHeight }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={data}
                layout="vertical"
                margin={{
                  top: 5,
                  right: 12,
                  bottom: 5,
                  left: 0,
                }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />

                <XAxis
                  type="number"
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "var(--muted-foreground)",
                    fontSize: 11,
                  }}
                />

                <YAxis
                  type="category"
                  dataKey="category"
                  width={85}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "var(--muted-foreground)",
                    fontSize: 11,
                  }}
                />

                <Tooltip
                  cursor={{
                    fill: "var(--muted)",
                    opacity: 0.5,
                  }}
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                    color: "var(--card-foreground)",
                  }}
                  itemStyle={{
                    color: "var(--card-foreground)",
                  }}
                />

                <Bar
                  dataKey="availableStock"
                  name="Available units"
                  fill="var(--primary)"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={28}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : (
        <div
          className="
                        flex min-h-[230px]
                        items-center justify-center
                        text-sm text-muted-foreground
                    "
        >
          No category data available.
        </div>
      )}

      {/* ACCESSIBLE CATEGORY SUMMARY */}

      <div className="mt-4 space-y-2 border-t pt-4">
        {data.map((category) => (
          <div
            key={category.categoryId}
            className="
                            flex min-w-0 items-center
                            justify-between gap-3 text-xs
                        "
          >
            <span className="min-w-0 break-words text-muted-foreground">
              {category.category}
            </span>

            <span className="shrink-0 font-medium tabular-nums">
              {formatNumber(category.availableStock)} units
            </span>
          </div>
        ))}
      </div>

      {unknownVariants > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          {formatNumber(unknownVariants)} variants have unknown stock
          availability and are excluded from these totals.
        </p>
      )}
    </Card>
  );
}
