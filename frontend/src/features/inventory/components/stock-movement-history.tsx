"use client";

import { useState, useMemo, useDeferredValue } from "react";

import { ArrowRight, History, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { cn } from "@/lib/utils";

import {
  formatInventoryDate,
  formatInventoryQuantity,
} from "../inventory.utils";

import {
  DEFAULT_STOCK_MOVEMENT_FILTERS,
  filterAndSortStockMovements,
  formatSignedQuantity,
} from "../stock-movement.utils";

import type {
  StockMovement,
  StockMovementFilters,
} from "../types/inventory.types";

import StockMovementBadge from "./stock-movement-badge";

import StockMovementFilterToolbar from "./stock-movement-filter-toolbar";

// ================================
// PROPS
// ================================

interface StockMovementHistoryProps {
  movements: StockMovement[];
}

// ================================
// SIGNED QUANTITY
// ================================

function SignedQuantity({ value }: { value: number }) {
  return (
    <span
      className={cn(
        "break-all font-semibold tabular-nums",
        value > 0
          ? "text-emerald-600 dark:text-emerald-400"
          : value < 0
            ? "text-rose-600 dark:text-rose-400"
            : "text-muted-foreground",
      )}
    >
      {formatSignedQuantity(value)}
    </span>
  );
}

// ================================
// STOCK TRANSITION
// ================================

function StockTransition({
  previous,
  current,
}: {
  previous: number;
  current: number;
}) {
  return (
    <div
      className="
        flex min-w-0 flex-wrap
        items-center gap-1.5
        text-sm tabular-nums
      "
    >
      <span className="break-all text-muted-foreground">
        {formatInventoryQuantity(previous)}
      </span>

      <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />

      <span className="break-all font-semibold">
        {formatInventoryQuantity(current)}
      </span>
    </div>
  );
}

// ================================
// STOCK MOVEMENT HISTORY
// ================================

export default function StockMovementHistory({
  movements,
}: StockMovementHistoryProps) {
  const [filters, setFilters] = useState<StockMovementFilters>({
    ...DEFAULT_STOCK_MOVEMENT_FILTERS,
  });

  const deferredSearch = useDeferredValue(filters.search);

  const isSearchPending = deferredSearch !== filters.search;

  const filteredMovements = useMemo(
    () =>
      filterAndSortStockMovements(movements, {
        search: deferredSearch,
        type: filters.type,
        sort: filters.sort,
      }),
    [movements, deferredSearch, filters.type, filters.sort],
  );

  const handleReset = () => {
    setFilters({
      ...DEFAULT_STOCK_MOVEMENT_FILTERS,
    });
  };

  const hasMovements = movements.length > 0;

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader>
        <CardTitle>Stock movement history</CardTitle>

        <CardDescription>
          Search and review recorded inventory transactions and quantity
          changes.
        </CardDescription>
      </CardHeader>

      <CardContent className="min-w-0 space-y-5">
        {hasMovements && (
          <>
            <StockMovementFilterToolbar
              filters={filters}
              onFiltersChange={setFilters}
              onReset={handleReset}
            />

            <div className="border-y py-3">
              <p
                aria-live="polite"
                className="text-xs text-muted-foreground sm:text-sm"
              >
                Showing{" "}
                <span className="font-semibold text-foreground">
                  {formatInventoryQuantity(filteredMovements.length)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-foreground">
                  {formatInventoryQuantity(movements.length)}
                </span>{" "}
                movements
                {isSearchPending && <span> · Updating...</span>}
              </p>
            </div>
          </>
        )}

        <div
          aria-busy={isSearchPending}
          className={cn(
            "min-w-0 transition-opacity motion-reduce:transition-none",
            isSearchPending && "opacity-60",
          )}
        >
          {filteredMovements.length === 0 ? (
            <div
              className="
                flex min-h-56 flex-col
                items-center justify-center
                gap-3 rounded-xl border
                border-dashed p-4 text-center
              "
            >
              {hasMovements ? (
                <SearchX className="size-9 text-muted-foreground" />
              ) : (
                <History className="size-9 text-muted-foreground" />
              )}

              <h3 className="font-medium">
                {hasMovements ? "No matching movements" : "No stock movements"}
              </h3>

              <p className="max-w-sm text-sm text-muted-foreground">
                {hasMovements
                  ? "Try changing your search or movement filters."
                  : "Recorded warehouse transactions will appear here."}
              </p>

              {hasMovements && (
                <Button type="button" variant="outline" onClick={handleReset}>
                  Reset filters
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}

              <div
                className="
                  hidden min-w-0 overflow-hidden
                  rounded-xl border lg:block
                "
              >
                <Table className="min-w-[1050px]">
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Movement</TableHead>

                      <TableHead className="text-right">
                        Physical change
                      </TableHead>

                      <TableHead className="text-right">
                        Reserved change
                      </TableHead>

                      <TableHead>Physical stock</TableHead>

                      <TableHead>Reason</TableHead>

                      <TableHead>Reference</TableHead>

                      <TableHead>Date and time</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {filteredMovements.map((movement) => (
                      <TableRow key={movement.id}>
                        <TableCell>
                          <StockMovementBadge type={movement.type} />
                        </TableCell>

                        <TableCell className="text-right">
                          <SignedQuantity value={movement.quantityDelta} />
                        </TableCell>

                        <TableCell className="text-right">
                          <SignedQuantity value={movement.reservedDelta} />
                        </TableCell>

                        <TableCell>
                          <StockTransition
                            previous={movement.previousStock}
                            current={movement.newStock}
                          />
                        </TableCell>

                        <TableCell
                          className="
                            max-w-64 whitespace-normal
                            break-words text-sm
                          "
                        >
                          {movement.reason || "—"}
                        </TableCell>

                        <TableCell
                          className="
                            max-w-40 whitespace-normal
                            break-all font-mono text-xs
                            text-muted-foreground
                          "
                        >
                          {movement.reference || "—"}
                        </TableCell>

                        <TableCell className="text-xs text-muted-foreground">
                          {formatInventoryDate(movement.createdAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* MOBILE AND TABLET CARDS */}

              <div
                className="
                  grid min-w-0 grid-cols-1
                  gap-3 sm:grid-cols-2 lg:hidden
                "
              >
                {filteredMovements.map((movement) => (
                  <article
                    key={movement.id}
                    className="
                      min-w-0 space-y-4
                      rounded-xl border p-3 sm:p-4
                    "
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StockMovementBadge type={movement.type} />

                      <SignedQuantity value={movement.quantityDelta} />
                    </div>

                    <div
                      className="
                        grid min-w-0 grid-cols-1
                        gap-2 min-[380px]:grid-cols-2
                      "
                    >
                      <div className="min-w-0 space-y-1.5 rounded-lg bg-muted/40 p-3">
                        <p className="text-xs text-muted-foreground">
                          Physical stock
                        </p>

                        <StockTransition
                          previous={movement.previousStock}
                          current={movement.newStock}
                        />
                      </div>

                      <div className="min-w-0 space-y-1.5 rounded-lg bg-muted/40 p-3">
                        <p className="text-xs text-muted-foreground">
                          Reserved change
                        </p>

                        <SignedQuantity value={movement.reservedDelta} />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Reason</p>

                      <p className="break-words text-sm leading-relaxed">
                        {movement.reason || "Not provided"}
                      </p>
                    </div>

                    {movement.reference && (
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">
                          Reference
                        </p>

                        <p className="break-all font-mono text-xs">
                          {movement.reference}
                        </p>
                      </div>
                    )}

                    <p className="border-t pt-3 text-xs text-muted-foreground">
                      {formatInventoryDate(movement.createdAt)}
                    </p>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
