"use client";

import { Search, X, Plus, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { CategorySortOption } from "../categories.types";

// ================================
// SORT OPTIONS
// ================================

const SORT_OPTIONS: {
  value: CategorySortOption;
  label: string;
}[] = [
  {
    value: "NAME_ASC",
    label: "Name A–Z",
  },
  {
    value: "NAME_DESC",
    label: "Name Z–A",
  },
  {
    value: "PRODUCTS_DESC",
    label: "Most products",
  },
  {
    value: "PRODUCTS_ASC",
    label: "Fewest products",
  },
  {
    value: "NEWEST",
    label: "Newest first",
  },
  {
    value: "OLDEST",
    label: "Oldest first",
  },
];

// ================================
// PROPS
// ================================

interface CategoryToolbarProps {
  search: string;
  sort: CategorySortOption;
  canManage: boolean;
  isRefreshing: boolean;
  disabled?: boolean;

  onSearchChange: (value: string) => void;

  onSortChange: (value: CategorySortOption) => void;

  onRefresh: () => void;

  onCreate?: () => void;
}

// ================================
// CATEGORY TOOLBAR
// ================================

export default function CategoryToolbar({
  search,
  sort,
  canManage,
  isRefreshing,
  disabled = false,
  onSearchChange,
  onSortChange,
  onRefresh,
  onCreate,
}: CategoryToolbarProps) {
  return (
    <div
      className="
        flex min-w-0 flex-col gap-3
        lg:flex-row lg:items-center
      "
    >
      {/* SEARCH */}

      <div className="relative min-w-0 flex-1">
        <Search
          className="
            pointer-events-none absolute
            top-1/2 left-3 size-4
            -translate-y-1/2
            text-muted-foreground
          "
        />

        <Input
          type="search"
          value={search}
          placeholder="Search categories..."
          aria-label="Search categories"
          disabled={disabled}
          onChange={(event) => onSearchChange(event.target.value)}
          className="
            w-full min-w-0 pr-9 pl-9
            [&::-webkit-search-cancel-button]:hidden
          "
        />

        {search && (
          <button
            type="button"
            aria-label="Clear category search"
            disabled={disabled}
            onClick={() => onSearchChange("")}
            className="
              absolute top-1/2 right-2
              flex size-6 -translate-y-1/2
              items-center justify-center
              rounded-md text-muted-foreground
              hover:bg-muted hover:text-foreground
              focus-visible:outline-2
              focus-visible:outline-ring
            "
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* SORT AND REFRESH */}

      <div className="flex min-w-0 items-center gap-2">
        <Select
          value={sort}
          disabled={disabled}
          onValueChange={(value) => {
            const option = SORT_OPTIONS.find((item) => item.value === value);

            if (option) {
              onSortChange(option.value);
            }
          }}
        >
          <SelectTrigger
            aria-label="Sort categories"
            className="
              min-w-0 flex-1
              lg:w-[155px] lg:flex-none
            "
          >
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>

          <SelectContent>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="outline"
          size="icon"
          disabled={disabled || isRefreshing}
          onClick={onRefresh}
          aria-label="Refresh categories"
          title="Refresh categories"
          className="shrink-0"
        >
          <RefreshCw
            className={`
              size-4
              ${isRefreshing ? "animate-spin" : ""}
            `}
          />
        </Button>
      </div>

      {/* CREATE CATEGORY */}

      {canManage && (
        <Button
          type="button"
          onClick={onCreate}
          disabled={disabled || !onCreate}
          className="w-full shrink-0 lg:w-auto"
        >
          <Plus className="size-4" />
          Add category
        </Button>
      )}
    </div>
  );
}
