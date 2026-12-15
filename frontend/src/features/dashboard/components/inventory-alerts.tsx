"use client";

import { useState } from "react";

import { AlertTriangle, CircleCheck, Package } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import type {
  DashboardOverview,
  InventoryAlertStatus,
} from "../dashboard.types";

import { formatNumber, getInventoryAlerts } from "../utils/dashboard.utils";

// ================================
// FILTER TYPES
// ================================

type AlertFilter = "ALL" | InventoryAlertStatus;

const filters: {
  label: string;
  value: AlertFilter;
}[] = [
  {
    label: "All alerts",
    value: "ALL",
  },
  {
    label: "Low stock",
    value: "LOW_STOCK",
  },
  {
    label: "Out of stock",
    value: "OUT_OF_STOCK",
  },
];

// ================================
// COMPONENT PROPS
// ================================

interface InventoryAlertsProps {
  overview: DashboardOverview;
}

// ================================
// INVENTORY ALERTS
// ================================

export default function InventoryAlerts({ overview }: InventoryAlertsProps) {
  const [filter, setFilter] = useState<AlertFilter>("ALL");

  const [showAll, setShowAll] = useState(false);

  const alerts = getInventoryAlerts(overview);

  const filteredAlerts = alerts.filter(
    (alert) => filter === "ALL" || alert.status === filter,
  );

  const visibleAlerts = showAll ? filteredAlerts : filteredAlerts.slice(0, 5);

  return (
    <Card
      className="
                min-w-0 gap-0
                rounded-2xl p-4
                shadow-sm sm:p-6
            "
    >
      {/* HEADER */}

      <div className="flex min-w-0 items-start gap-3">
        <div
          className="
                        flex size-11 shrink-0
                        items-center justify-center
                        rounded-xl bg-amber-500/10
                    "
        >
          <AlertTriangle
            aria-hidden="true"
            className="
                            size-5 text-amber-600
                            dark:text-amber-400
                        "
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">Inventory alerts</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Variants requiring your attention
          </p>
        </div>

        <span
          className="
                        shrink-0 rounded-lg
                        bg-muted px-2.5 py-1
                        text-xs font-medium
                        tabular-nums
                    "
        >
          {formatNumber(alerts.length)}
        </span>
      </div>

      {/* FILTERS */}

      <div
        aria-label="Filter inventory alerts"
        className="mt-5 flex flex-wrap gap-2"
      >
        {filters.map((item) => (
          <Button
            key={item.value}
            type="button"
            size="sm"
            variant={filter === item.value ? "default" : "outline"}
            aria-pressed={filter === item.value}
            onClick={() => {
              setFilter(item.value);
              setShowAll(false);
            }}
            className="min-h-9 rounded-lg text-xs"
          >
            {item.label}
          </Button>
        ))}
      </div>

      {/* ALERT LIST */}

      <div className="mt-5">
        {visibleAlerts.length > 0 ? (
          <ul className="divide-y divide-border">
            {visibleAlerts.map((alert) => {
              const isOutOfStock = alert.status === "OUT_OF_STOCK";

              return (
                <li
                  key={alert.variantId}
                  className="
                                        flex min-w-0
                                        items-start gap-3
                                        py-4
                                    "
                >
                  <div
                    className="
                                            flex size-10
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-xl bg-muted
                                        "
                  >
                    <Package
                      aria-hidden="true"
                      className="
                                                size-4
                                                text-muted-foreground
                                            "
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="
                                                break-words
                                                text-sm font-medium
                                            "
                    >
                      {alert.productName}
                    </p>

                    <p
                      className="
                                                mt-1 text-xs
                                                text-muted-foreground
                                            "
                    >
                      {alert.color}
                      {" · "}
                      {alert.size}
                    </p>

                    <p
                      className="
                                                mt-1 break-all
                                                font-mono text-[10px]
                                                text-muted-foreground
                                            "
                    >
                      {alert.sku}
                    </p>

                    <span
                      className={cn(
                        "mt-2 inline-flex",
                        "rounded-md px-2 py-1",
                        "text-[11px] font-medium",
                        isOutOfStock
                          ? "bg-red-500/10 text-red-600 dark:text-red-400"
                          : "bg-amber-500/10 text-amber-700 dark:text-amber-400",
                      )}
                    >
                      {isOutOfStock
                        ? "Out of stock"
                        : `${formatNumber(alert.availableStock)} units left`}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div
            className="
                            flex min-h-[180px]
                            flex-col items-center
                            justify-center gap-3
                            text-center
                        "
          >
            <CircleCheck
              aria-hidden="true"
              className="
                                size-8 text-emerald-600
                                dark:text-emerald-400
                            "
            />

            <p className="text-sm font-medium">No matching alerts</p>

            <p className="text-xs text-muted-foreground">
              No variants match this filter.
            </p>
          </div>
        )}
      </div>

      {/* EXPAND / COLLAPSE */}

      {filteredAlerts.length > 5 && (
        <Button
          type="button"
          variant="outline"
          aria-expanded={showAll}
          onClick={() => setShowAll((previous) => !previous)}
          className="mt-4 min-h-10 w-full rounded-xl"
        >
          {showAll
            ? "Show fewer alerts"
            : `View all ${filteredAlerts.length} alerts`}
        </Button>
      )}
    </Card>
  );
}
