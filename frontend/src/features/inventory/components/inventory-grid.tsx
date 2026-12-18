"use client";

import { Card, CardContent } from "@/components/ui/card";

import ProductImage from "@/features/products/components/product-image";

import { formatProductPrice } from "@/features/products/products.utils";

import {
  formatInventoryDate,
  formatInventoryQuantity,
} from "../inventory.utils";

import type { InventoryRecord } from "../types/inventory.types";

import InventoryStockBadge from "./inventory-stock-badge";

import InventoryAvailabilityBadge from "./inventory-availability-badge";

import InventoryQuantities from "./inventory-quantities";

import InventoryRecordActions from "./inventory-record-actions";

// ================================
// PROPS
// ================================

interface InventoryGridProps {
  records: InventoryRecord[];

  canManage: boolean;

  onAdjustStock: (record: InventoryRecord) => void;

  actionsDisabled?: boolean;
}

// ================================
// INVENTORY GRID
// ================================

export default function InventoryGrid({
  records,
  canManage,
  onAdjustStock,
  actionsDisabled = false,
}: InventoryGridProps) {
  return (
    <div
      className="
        grid min-w-0 grid-cols-1 gap-3
        sm:grid-cols-2
        xl:grid-cols-3
        2xl:grid-cols-4
      "
    >
      {records.map((record) => (
        <Card
          key={record.id}
          className="
            min-w-0 gap-0 overflow-hidden py-0
            transition-colors
            hover:border-primary/30
          "
        >
          <CardContent
            className="
              flex h-full min-w-0
              flex-col gap-4 p-4
            "
          >
            {/* PRODUCT IDENTITY */}

            <div className="flex min-w-0 gap-3">
              <ProductImage
                imageUrl={record.imageUrl}
                name={record.productName}
                className="
                  size-14 shrink-0
                  rounded-lg
                "
                iconClassName="size-6"
              />

              <div className="min-w-0 flex-1">
                <h3
                  className="
                    break-words text-sm
                    font-semibold leading-snug
                  "
                >
                  {record.productName}
                </h3>

                <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                  {record.sku}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {record.color} / {record.size}
                </p>
              </div>
            </div>

            {/* CATEGORY AND PRICE */}

            <div
              className="
                flex flex-wrap items-center
                justify-between gap-2
              "
            >
              <span className="break-words text-xs text-muted-foreground">
                {record.category}
              </span>

              <span className="text-sm font-semibold tabular-nums">
                {formatProductPrice(record.price)}
              </span>
            </div>

            {/* INVENTORY QUANTITIES */}

            <InventoryQuantities record={record} />

            {/* STATUS */}

            <div className="flex flex-wrap gap-2">
              <InventoryStockBadge status={record.stockStatus} />

              <InventoryAvailabilityBadge record={record} />
            </div>

            {/* FOOTER */}

            <div
              className="
                mt-auto space-y-2
                border-t pt-3
              "
            >
              <div
                className="
                  flex flex-wrap items-center
                  justify-between gap-2
                  text-xs
                "
              >
                <span className="text-muted-foreground">
                  Low stock threshold
                </span>

                <span className="font-medium tabular-nums">
                  {formatInventoryQuantity(record.lowStockLevel)}
                </span>
              </div>

              <p className="text-xs leading-relaxed text-muted-foreground">
                Updated {formatInventoryDate(record.updatedAt)}
              </p>
            </div>

            {/* OWNER ACTIONS */}

            {/* INVENTORY RECORD ACTIONS */}

            <InventoryRecordActions
              record={record}
              canManage={canManage}
              onAdjustStock={onAdjustStock}
              disabled={actionsDisabled}
              className="h-10 w-full"
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
