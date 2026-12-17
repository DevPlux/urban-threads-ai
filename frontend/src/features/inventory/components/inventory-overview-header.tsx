"use client";

import { Boxes, Clock3, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import { formatInventoryDate } from "../inventory.utils";

// ================================
// PROPS
// ================================

interface InventoryOverviewHeaderProps {
  lastUpdatedAt?: number;

  isRefreshing: boolean;

  onRefresh: () => void;
}

// ================================
// INVENTORY HEADER
// ================================

export default function InventoryOverviewHeader({
  lastUpdatedAt,
  isRefreshing,
  onRefresh,
}: InventoryOverviewHeaderProps) {
  return (
    <section
      className="
        flex min-w-0 flex-col gap-5
        sm:flex-row sm:items-start
        sm:justify-between
      "
    >
      {/* PAGE INFORMATION */}

      <div className="min-w-0 space-y-3">
        <div className="flex items-center gap-2">
          <div
            className="
              flex size-9 shrink-0 items-center
              justify-center rounded-xl
              bg-primary/10 text-primary
            "
          >
            <Boxes className="size-5" />
          </div>

          <span
            className="
              text-xs font-medium uppercase
              tracking-wider text-muted-foreground
            "
          >
            Warehouse management
          </span>
        </div>

        <div className="space-y-1.5">
          <h1
            className="
              text-2xl font-semibold tracking-tight
              sm:text-3xl xl:text-4xl
            "
          >
            Inventory
          </h1>

          <p
            className="
              max-w-2xl text-sm leading-relaxed
              text-muted-foreground sm:text-base
            "
          >
            Monitor physical stock, track availability and manage your warehouse
            inventory.
          </p>
        </div>

        {Boolean(lastUpdatedAt) && (
          <div
            className="
              flex flex-wrap items-center gap-1.5
              text-xs text-muted-foreground
            "
          >
            <Clock3 className="size-3.5 shrink-0" />

            <span>
              Last updated:{" "}
              {formatInventoryDate(new Date(lastUpdatedAt!).toISOString())}
            </span>
          </div>
        )}
      </div>

      {/* REFRESH ACTION */}

      <Button
        type="button"
        variant="outline"
        onClick={onRefresh}
        disabled={isRefreshing}
        className="w-full shrink-0 sm:w-auto"
      >
        <RefreshCw className={cn("size-4", isRefreshing && "animate-spin")} />

        {isRefreshing ? "Refreshing..." : "Refresh inventory"}
      </Button>
    </section>
  );
}
