"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

import { Card } from "@/components/ui/card";

import type { DashboardOverview } from "../dashboard.types";

import { formatNumber, getInventoryHealthData } from "../utils/dashboard.utils";

// ================================
// CHART COLORS
// ================================

const stockColors = {
  AVAILABLE: "#22c55e",
  LOW_STOCK: "#f59e0b",
  OUT_OF_STOCK: "#ef4444",
} as const;

// ================================
// COMPONENT PROPS
// ================================

interface InventoryHealthChartProps {
  overview: DashboardOverview;
}

// ================================
// INVENTORY HEALTH CHART
// ================================

export default function InventoryHealthChart({
  overview,
}: InventoryHealthChartProps) {
  const data = getInventoryHealthData(overview);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  const activeVariants = overview.inventorySummary.activeVariants;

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
        <h2 className="text-lg font-semibold">Inventory health</h2>

        <p className="text-sm text-muted-foreground">
          Stock availability across active variants
        </p>
      </div>

      {/* CHART */}

      <div className="relative mt-5 h-[230px] min-w-0">
        {total > 0 ? (
          <>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="68%"
                  outerRadius="90%"
                  paddingAngle={3}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {data.map((item) => (
                    <Cell key={item.status} fill={stockColors[item.status]} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    color: "var(--card-foreground)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    fontSize: "12px",
                  }}
                  itemStyle={{
                    color: "var(--card-foreground)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* CENTER LABEL */}

            <div
              className="
                                pointer-events-none
                                absolute inset-0
                                flex flex-col
                                items-center justify-center
                            "
            >
              <span
                className="
                                    text-3xl font-semibold
                                    tracking-tight tabular-nums
                                "
              >
                {formatNumber(total)}
              </span>

              <span
                className="
                                    text-xs
                                    text-muted-foreground
                                "
              >
                Classified variants
              </span>
            </div>
          </>
        ) : (
          <div
            className="
                            flex h-full items-center
                            justify-center text-center
                            text-sm text-muted-foreground
                        "
          >
            No classified inventory data available.
          </div>
        )}
      </div>

      {/* LEGEND */}

      <div className="mt-4 space-y-3">
        {data.map((item) => {
          const percentage = total > 0 ? (item.value / total) * 100 : 0;

          return (
            <div
              key={item.status}
              className="
                                flex min-w-0
                                items-center gap-3
                            "
            >
              <span
                aria-hidden="true"
                className="
                                    size-2.5 shrink-0
                                    rounded-full
                                "
                style={{
                  backgroundColor: stockColors[item.status],
                }}
              />

              <span className="min-w-0 flex-1 text-sm">{item.name}</span>

              <span className="text-sm font-semibold tabular-nums">
                {formatNumber(item.value)}
              </span>

              <span
                className="
                                    w-12 shrink-0
                                    text-right text-xs
                                    tabular-nums
                                    text-muted-foreground
                                "
              >
                {percentage.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>

      {total !== activeVariants && (
        <p className="mt-4 text-xs text-muted-foreground">
          Stock classifications do not currently match the active variant count.
        </p>
      )}
    </Card>
  );
}
