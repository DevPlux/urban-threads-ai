"use client";

import { Layers3, Shirt, FolderOpen } from "lucide-react";

import { getCategoryStatistics } from "../categories.utils";

import type { Category } from "../categories.types";

// ================================
// PROPS
// ================================

interface CategoryStatisticsProps {
  categories: Category[];
}

// ================================
// CATEGORY STATISTICS
// ================================

export default function CategoryStatistics({
  categories,
}: CategoryStatisticsProps) {
  const statistics = getCategoryStatistics(categories);

  const items = [
    {
      label: "Total categories",
      value: statistics.totalCategories,
      icon: Layers3,
      iconClassName: "bg-primary/10 text-primary",
    },
    {
      label: "Assigned products",
      value: statistics.assignedProducts,
      icon: Shirt,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Empty categories",
      value: statistics.emptyCategories,
      icon: FolderOpen,
      iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <div
      className="
        grid min-w-0 grid-cols-1
        gap-2 sm:grid-cols-3 sm:gap-3
      "
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <article
            key={item.label}
            className="
              flex min-w-0 items-center gap-3
              rounded-xl border bg-card p-3
              sm:flex-col sm:items-start sm:p-4
            "
          >
            <div
              className={`
                flex size-10 shrink-0
                items-center justify-center
                rounded-xl
                ${item.iconClassName}
              `}
            >
              <Icon className="size-5" />
            </div>

            <div className="min-w-0 space-y-1">
              <p className="text-xs text-muted-foreground">{item.label}</p>

              <p
                className="
                  text-xl font-semibold
                  tracking-tight tabular-nums
                  sm:text-2xl
                "
              >
                {item.value.toLocaleString("en-LK")}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
