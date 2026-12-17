"use client";

import { Package, SearchX, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";

interface InventoryEmptyStateProps {
  hasRecords: boolean;

  onReset: () => void;
}

export default function InventoryEmptyState({
  hasRecords,
  onReset,
}: InventoryEmptyStateProps) {
  const Icon = hasRecords ? SearchX : Package;

  return (
    <div
      className="
        flex min-h-64 min-w-0 flex-col
        items-center justify-center gap-4
        rounded-xl border border-dashed
        p-5 text-center sm:p-8
      "
    >
      <div
        className="
          flex size-14 items-center
          justify-center rounded-2xl
          bg-primary/10 text-primary
        "
      >
        <Icon className="size-7" />
      </div>

      <div className="max-w-sm space-y-2">
        <h3 className="text-base font-semibold">
          {hasRecords
            ? "No matching inventory records"
            : "No inventory records"}
        </h3>

        <p
          className="
            text-sm leading-relaxed
            text-muted-foreground
          "
        >
          {hasRecords
            ? "Try changing your search terms or removing some filters."
            : "Create product variants to begin tracking warehouse inventory."}
        </p>
      </div>

      {hasRecords && (
        <Button type="button" variant="outline" onClick={onReset}>
          <RotateCcw className="size-4" />
          Reset filters
        </Button>
      )}
    </div>
  );
}
