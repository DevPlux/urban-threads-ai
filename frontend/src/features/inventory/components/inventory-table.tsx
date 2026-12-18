"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { cn } from "@/lib/utils";

import ProductImage from "@/features/products/components/product-image";

import {
  formatInventoryQuantity,
  formatInventoryDate,
} from "../inventory.utils";

import type { InventoryRecord } from "../types/inventory.types";

import InventoryStockBadge from "./inventory-stock-badge";

import InventoryAvailabilityBadge from "./inventory-availability-badge";

import InventoryQuantities from "./inventory-quantities";

import InventoryRecordActions from "./inventory-record-actions";

// ================================
// PROPS
// ================================

interface InventoryTableProps {
  records: InventoryRecord[];

  canManage: boolean;

  onAdjustStock: (record: InventoryRecord) => void;

  actionsDisabled?: boolean;
}

// ================================
// INVENTORY TABLE
// ================================

export default function InventoryTable({
  records,
  canManage,
  onAdjustStock,
  actionsDisabled = false,
}: InventoryTableProps) {
  return (
    <>
      {/* DESKTOP TABLE */}

      <div
        className="
          hidden min-w-0 overflow-hidden
          rounded-xl border lg:block
        "
      >
        <Table className={canManage ? "min-w-[1400px]" : "min-w-[1250px]"}>
          <TableHeader>
            <TableRow className="bg-muted/40">
              <TableHead className="min-w-64">Product / SKU</TableHead>

              <TableHead>Variant</TableHead>

              <TableHead className="text-right">Physical</TableHead>

              <TableHead className="text-right">Reserved</TableHead>

              <TableHead className="text-right">Available</TableHead>

              <TableHead className="text-right">Sellable</TableHead>

              <TableHead className="text-right">Threshold</TableHead>

              <TableHead>Status</TableHead>

              <TableHead>Updated</TableHead>

              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {records.map((record) => (
              <TableRow key={record.id}>
                {/* PRODUCT */}

                <TableCell>
                  <div
                    className="
                      flex min-w-0
                      items-center gap-3
                    "
                  >
                    <ProductImage
                      imageUrl={record.imageUrl}
                      name={record.productName}
                      className="
                        size-11 shrink-0
                        rounded-lg
                      "
                      iconClassName="size-5"
                    />

                    <div className="min-w-0">
                      <p
                        className="
                          max-w-56 whitespace-normal
                          break-words text-sm
                          font-medium
                        "
                      >
                        {record.productName}
                      </p>

                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        {record.sku}
                      </p>

                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {record.category}
                      </p>
                    </div>
                  </div>
                </TableCell>

                {/* VARIANT */}

                <TableCell>
                  <p className="text-sm font-medium">{record.color}</p>

                  <p className="text-xs text-muted-foreground">
                    Size {record.size}
                  </p>
                </TableCell>

                {/* PHYSICAL STOCK */}

                <TableCell className="text-right tabular-nums">
                  {formatInventoryQuantity(record.quantity)}
                </TableCell>

                {/* RESERVED STOCK */}

                <TableCell
                  className={cn(
                    "text-right tabular-nums",
                    record.reservedStock > 0
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-muted-foreground",
                  )}
                >
                  {formatInventoryQuantity(record.reservedStock)}
                </TableCell>

                {/* AVAILABLE STOCK */}

                <TableCell className="text-right tabular-nums">
                  {formatInventoryQuantity(record.availableStock)}
                </TableCell>

                {/* SELLABLE STOCK */}

                <TableCell
                  className={cn(
                    "text-right font-semibold tabular-nums",
                    record.sellableStock > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground",
                  )}
                >
                  {formatInventoryQuantity(record.sellableStock)}
                </TableCell>

                {/* THRESHOLD */}

                <TableCell className="text-right tabular-nums text-muted-foreground">
                  {formatInventoryQuantity(record.lowStockLevel)}
                </TableCell>

                {/* STATUS */}

                <TableCell>
                  <div className="flex flex-col items-start gap-1.5">
                    <InventoryStockBadge status={record.stockStatus} />

                    <InventoryAvailabilityBadge record={record} />
                  </div>
                </TableCell>

                {/* UPDATED */}

                <TableCell className="text-xs text-muted-foreground">
                  {formatInventoryDate(record.updatedAt)}
                </TableCell>

                {/* INVENTORY RECORD ACTIONS */}

                <TableCell>
                  <InventoryRecordActions
                    record={record}
                    canManage={canManage}
                    onAdjustStock={onAdjustStock}
                    disabled={actionsDisabled}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* MOBILE AND TABLET COMPACT LIST */}

      <div className="min-w-0 space-y-3 lg:hidden">
        {records.map((record) => (
          <article
            key={record.id}
            className="
              min-w-0 space-y-4 rounded-xl
              border bg-card p-3 sm:p-4
            "
          >
            {/* PRODUCT IDENTITY */}

            <div className="flex min-w-0 gap-3">
              <ProductImage
                imageUrl={record.imageUrl}
                name={record.productName}
                className="
                  size-12 shrink-0
                  rounded-lg
                "
                iconClassName="size-5"
              />

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-sm font-medium">
                  {record.productName}
                </h3>

                <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                  {record.sku}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {record.color} / {record.size}
                  {" · "}
                  {record.category}
                </p>
              </div>
            </div>

            {/* QUANTITIES */}

            <InventoryQuantities
              record={record}
              className="min-[480px]:grid-cols-4"
            />

            {/* STATUS */}

            <div className="flex flex-wrap items-center gap-2">
              <InventoryStockBadge status={record.stockStatus} />

              <InventoryAvailabilityBadge record={record} />
            </div>

            {/* FOOTER INFORMATION */}

            <div
              className="
                flex flex-wrap justify-between
                gap-2 border-t pt-3
                text-xs text-muted-foreground
              "
            >
              <span>
                Threshold: {formatInventoryQuantity(record.lowStockLevel)}
              </span>

              <span>{formatInventoryDate(record.updatedAt)}</span>
            </div>

            {/* MOBILE INVENTORY ACTIONS */}

            <div className="min-w-0">
              <InventoryRecordActions
                record={record}
                canManage={canManage}
                onAdjustStock={onAdjustStock}
                disabled={actionsDisabled}
                className="h-10 w-full sm:w-auto"
              />
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
