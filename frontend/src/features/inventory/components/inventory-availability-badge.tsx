import { Archive, CirclePause, PackageCheck, PackageX } from "lucide-react";

import { cn } from "@/lib/utils";

import type { InventoryRecord } from "../types/inventory.types";

interface InventoryAvailabilityBadgeProps {
  record: InventoryRecord;
  className?: string;
}

export default function InventoryAvailabilityBadge({
  record,
  className,
}: InventoryAvailabilityBadgeProps) {
  let label = "Sellable";

  let Icon = PackageCheck;

  let styles = "bg-emerald-500/10 text-emerald-700 " + "dark:text-emerald-400";

  if (record.productStatus === "ARCHIVED") {
    label = "Archived product";

    Icon = Archive;

    styles = "bg-muted text-muted-foreground";
  } else if (record.productStatus === "INACTIVE") {
    label = "Inactive product";

    Icon = CirclePause;

    styles = "bg-muted text-muted-foreground";
  } else if (!record.isActive) {
    label = "Inactive variant";

    Icon = CirclePause;

    styles = "bg-muted text-muted-foreground";
  } else if (!record.isSellable) {
    label = "Not sellable";

    Icon = PackageX;

    styles = "bg-red-500/10 text-red-700 " + "dark:text-red-400";
  }

  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center",
        "gap-1.5 rounded-md px-2 py-1",
        "text-xs font-medium",
        styles,
        className,
      )}
    >
      <Icon className="size-3.5 shrink-0" />

      <span>{label}</span>
    </span>
  );
}
