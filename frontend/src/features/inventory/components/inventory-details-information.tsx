import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { cn } from "@/lib/utils";

import { formatProductPrice } from "@/features/products/products.utils";

import {
  formatInventoryDate,
  formatInventoryQuantity,
} from "../inventory.utils";

import type { InventoryRecord } from "../types/inventory.types";

interface InventoryDetailsInformationProps {
  record: InventoryRecord;
}

export default function InventoryDetailsInformation({
  record,
}: InventoryDetailsInformationProps) {
  const information = [
    {
      label: "Product code",
      value: record.productCode,
    },
    {
      label: "Category",
      value: record.category,
    },
    {
      label: "Color",
      value: record.color,
    },
    {
      label: "Clothing size",
      value: record.size,
    },
    {
      label: "Unit price",
      value: formatProductPrice(record.price),
    },
    {
      label: "Low stock threshold",
      value: `${formatInventoryQuantity(record.lowStockLevel)} units`,
    },
    {
      label: "Product status",
      value:
        record.productStatus === "ACTIVE"
          ? "Active"
          : record.productStatus === "ARCHIVED"
            ? "Archived"
            : "Inactive",
    },
    {
      label: "Variant status",
      value: record.isActive ? "Active" : "Inactive",
    },
    {
      label: "Catalogue eligibility",
      value: record.isCatalogueActive ? "Included" : "Excluded",
    },
    {
      label: "Created at",
      value: formatInventoryDate(record.createdAt),
    },
    {
      label: "Last stock record update",
      value: formatInventoryDate(record.updatedAt),
    },
  ];

  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Inventory information</CardTitle>

        <CardDescription>
          Product, variant and warehouse configuration.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <dl
          className="
            grid min-w-0 grid-cols-1 gap-5
            sm:grid-cols-2
            xl:grid-cols-3
          "
        >
          {information.map((item) => (
            <div key={item.label} className="min-w-0 space-y-1.5">
              <dt className="text-xs text-muted-foreground">{item.label}</dt>

              <dd
                className="
                  break-words text-sm
                  font-medium leading-relaxed
                "
              >
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* CATALOGUE ELIGIBILITY INFORMATION */}

        <div
          className={cn(
            "rounded-lg border p-3 text-sm leading-relaxed",
            record.isCatalogueActive
              ? "border-emerald-500/20 bg-emerald-500/5"
              : "border-amber-500/20 bg-amber-500/5",
          )}
        >
          <p
            className={cn(
              "font-medium",
              record.isCatalogueActive
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-amber-600 dark:text-amber-400",
            )}
          >
            {record.isCatalogueActive
              ? "Included in active catalogue"
              : "Excluded from active catalogue"}
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            {record.isCatalogueActive
              ? "Unreserved units are eligible for sale. Actual availability depends on the current stock quantity."
              : "Physical inventory remains in the warehouse, but these units are not eligible for sale while the product or variant is inactive."}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
