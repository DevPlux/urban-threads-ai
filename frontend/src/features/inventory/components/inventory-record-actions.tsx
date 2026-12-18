"use client";

import Link from "next/link";

import { Eye, PackagePlus } from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import type { InventoryRecord } from "../types/inventory.types";

// ================================
// PROPS
// ================================

interface InventoryRecordActionsProps {
  record: InventoryRecord;

  canManage: boolean;

  onAdjustStock: (record: InventoryRecord) => void;

  disabled?: boolean;

  className?: string;
}

// ================================
// INVENTORY RECORD ACTIONS
// ================================

export default function InventoryRecordActions({
  record,
  canManage,
  onAdjustStock,
  disabled = false,
  className,
}: InventoryRecordActionsProps) {
  return (
    <div
      className="
        flex min-w-0 flex-wrap
        items-center gap-2
      "
    >
      {/* VIEW DETAILS — OWNER AND STAFF */}

      <Button
        type="button"
        variant="outline"
        size="sm"
        asChild
        className={cn("gap-2 whitespace-nowrap", className)}
      >
        <Link
          href={`/inventory/${encodeURIComponent(record.id)}`}
          prefetch={false}
          aria-label={`View inventory details for ${record.sku}`}
        >
          <Eye className="size-4 shrink-0" />

          <span>View details</span>
        </Link>
      </Button>

      {/* ADJUST STOCK — OWNER ONLY */}

      {canManage && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-label={`Adjust stock for ${record.sku}`}
          onClick={() => onAdjustStock(record)}
          className={cn(
            "gap-2 whitespace-nowrap",
            "transition-colors",
            "hover:border-primary/40",
            "hover:bg-primary/5",
            "hover:text-primary",
            className,
          )}
        >
          <PackagePlus className="size-4 shrink-0" />

          <span>Adjust stock</span>
        </Button>
      )}
    </div>
  );
}
