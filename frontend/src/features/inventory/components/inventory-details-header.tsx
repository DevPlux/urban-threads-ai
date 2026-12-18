"use client";

import Link from "next/link";

import { ArrowLeft, RefreshCw, Clock3, PackagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Card, CardContent } from "@/components/ui/card";

import { cn } from "@/lib/utils";

import ProductImage from "@/features/products/components/product-image";

import type { InventoryRecord } from "../types/inventory.types";

import { formatInventoryDate } from "../inventory.utils";

import InventoryStockBadge from "./inventory-stock-badge";

import InventoryAvailabilityBadge from "./inventory-availability-badge";

// ================================
// PROPS
// ================================

interface InventoryDetailsHeaderProps {
  record: InventoryRecord;

  lastUpdatedAt: number;

  isRefreshing: boolean;

  onRefresh: () => void;

  canManage?: boolean;

  adjustmentDisabled?: boolean;

  onAdjustStock?: () => void;
}

// ================================
// INVENTORY DETAILS HEADER
// ================================

export default function InventoryDetailsHeader({
  record,
  lastUpdatedAt,
  isRefreshing,
  onRefresh,
  canManage = false,
  adjustmentDisabled = false,
  onAdjustStock,
}: InventoryDetailsHeaderProps) {
  return (
    <section className="min-w-0 space-y-4">
      {/* NAVIGATION AND ACTIONS */}

      <div
        className="
          flex min-w-0 flex-col gap-3
          sm:flex-row sm:flex-wrap
          sm:items-center sm:justify-between
        "
      >
        <Button variant="ghost" size="sm" asChild className="w-fit">
          <Link href="/inventory" prefetch={false}>
            <ArrowLeft className="size-4" />
            Back to inventory
          </Link>
        </Button>

        <div
          className="
            flex min-w-0 flex-wrap
            items-center gap-2
          "
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            onClick={onRefresh}
            className="h-10 flex-1 sm:flex-none"
          >
            <RefreshCw
              className={cn("size-4", isRefreshing && "animate-spin")}
            />

            {isRefreshing ? "Refreshing..." : "Refresh"}
          </Button>

          {canManage && onAdjustStock && (
            <Button
              type="button"
              size="sm"
              disabled={adjustmentDisabled || isRefreshing}
              onClick={onAdjustStock}
              className="h-10 flex-1 gap-2 sm:flex-none"
            >
              <PackagePlus className="size-4 shrink-0" />
              Adjust stock
            </Button>
          )}
        </div>
      </div>

      {/* PRODUCT IDENTITY */}

      <Card className="min-w-0 overflow-hidden">
        <CardContent
          className="
            flex min-w-0 flex-col gap-5
            sm:flex-row sm:items-start
          "
        >
          <ProductImage
            imageUrl={record.imageUrl}
            name={record.productName}
            className="
              size-20 shrink-0 rounded-xl
              sm:size-24 lg:size-28
            "
            iconClassName="size-10"
          />

          <div className="min-w-0 flex-1 space-y-3">
            <div className="space-y-1">
              <p
                className="
                  text-xs font-medium uppercase
                  tracking-wider text-muted-foreground
                "
              >
                Inventory details
              </p>

              <h1
                className="
                  break-words text-xl font-bold
                  tracking-tight sm:text-2xl
                  lg:text-3xl
                "
              >
                {record.productName}
              </h1>

              <p
                className="
                  break-all font-mono text-sm
                  text-muted-foreground
                "
              >
                {record.sku}
              </p>
            </div>

            <p
              className="
                break-words text-sm
                text-muted-foreground
              "
            >
              {record.color}
              {" · "}
              Size {record.size}
              {" · "}
              {record.category}
            </p>

            <div className="flex flex-wrap gap-2">
              <InventoryStockBadge status={record.stockStatus} />

              <InventoryAvailabilityBadge record={record} />
            </div>

            {lastUpdatedAt > 0 && (
              <div
                className="
                  flex items-start gap-1.5
                  text-xs text-muted-foreground
                "
              >
                <Clock3 className="mt-0.5 size-3.5 shrink-0" />

                <span>
                  Data refreshed{" "}
                  {formatInventoryDate(new Date(lastUpdatedAt).toISOString())}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
