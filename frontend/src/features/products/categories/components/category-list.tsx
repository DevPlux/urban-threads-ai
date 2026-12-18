"use client";

import { Folder, FolderOpen, Pencil, Plus, SearchX, Shirt } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";

import type { Category } from "../categories.types";

// ================================
// PROPS
// ================================

interface CategoryListProps {
  categories: Category[];
  totalCategories: number;
  canManage: boolean;
  disabled?: boolean;

  onEdit?: (category: Category) => void;
  onCreate?: () => void;
  onResetSearch?: () => void;
}

interface CategoryCardProps {
  category: Category;
  canManage: boolean;
  disabled: boolean;

  onEdit?: (category: Category) => void;
}

// ================================
// CATEGORY CARD
// ================================

function CategoryCard({
  category,
  canManage,
  disabled,
  onEdit,
}: CategoryCardProps) {
  const productCount = category._count.products;

  return (
    <article
      className="
        min-w-0 rounded-xl border
        bg-background p-3
        transition-colors
        hover:bg-muted/20 sm:p-4
      "
    >
      <div className="flex min-w-0 items-start gap-3">
        {/* CATEGORY ICON */}

        <div
          className="
            flex size-10 shrink-0
            items-center justify-center
            rounded-xl bg-primary/10
            text-primary
          "
        >
          <Folder className="size-5" />
        </div>

        {/* CATEGORY INFORMATION */}

        <div className="min-w-0 flex-1 space-y-2">
          <div className="min-w-0 space-y-1">
            <h3 className="break-words text-sm font-semibold">
              {category.name}
            </h3>

            <p
              className="
                break-all font-mono text-xs
                text-muted-foreground
              "
            >
              {category.slug}
            </p>
          </div>

          <p
            className="
              whitespace-pre-wrap break-words
              text-sm leading-relaxed
              text-muted-foreground
            "
          >
            {category.description || "No description provided."}
          </p>

          {/* PRODUCT COUNT */}

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <Shirt className="size-3" />
              {productCount.toLocaleString("en-LK")}{" "}
              {productCount === 1 ? "product" : "products"}
            </Badge>

            {productCount === 0 && (
              <span
                className="
                  text-xs text-amber-600
                  dark:text-amber-400
                "
              >
                Empty category
              </span>
            )}
          </div>
        </div>

        {/* EDIT ACTION */}

        {canManage && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={disabled || !onEdit}
            onClick={() => onEdit?.(category)}
            aria-label={`Edit ${category.name}`}
            title="Edit category"
            className="
              shrink-0 text-muted-foreground
              hover:text-primary
            "
          >
            <Pencil className="size-4" />
          </Button>
        )}
      </div>
    </article>
  );
}

// ================================
// CATEGORY LIST
// ================================

export default function CategoryList({
  categories,
  totalCategories,
  canManage,
  disabled = false,
  onEdit,
  onCreate,
  onResetSearch,
}: CategoryListProps) {
  const hasCategories = totalCategories > 0;

  // ================================
  // EMPTY STATE
  // ================================

  if (categories.length === 0) {
    const EmptyIcon = hasCategories ? SearchX : FolderOpen;

    return (
      <div
        className="
          flex min-h-[220px] min-w-0
          flex-col items-center justify-center
          gap-4 rounded-xl border
          border-dashed p-5 text-center
        "
      >
        <div
          className="
            flex size-14 items-center
            justify-center rounded-2xl
            bg-muted text-muted-foreground
          "
        >
          <EmptyIcon className="size-7" />
        </div>

        <div className="max-w-sm space-y-2">
          <h3 className="font-semibold">
            {hasCategories ? "No matching categories" : "No categories yet"}
          </h3>

          <p className="text-sm text-muted-foreground">
            {hasCategories
              ? "Try a different search to find your category."
              : "Create categories to organize your product catalogue."}
          </p>
        </div>

        {hasCategories ? (
          <Button
            type="button"
            variant="outline"
            disabled={disabled || !onResetSearch}
            onClick={onResetSearch}
          >
            Clear search
          </Button>
        ) : (
          canManage && (
            <Button
              type="button"
              variant="outline"
              disabled={disabled || !onCreate}
              onClick={onCreate}
            >
              <Plus className="size-4" />
              Create first category
            </Button>
          )
        )}
      </div>
    );
  }

  // ================================
  // CATEGORY RESULTS
  // ================================

  return (
    <div className="min-w-0 space-y-3">
      <div className="grid min-w-0 grid-cols-1 gap-3">
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            canManage={canManage}
            disabled={disabled}
            onEdit={onEdit}
          />
        ))}
      </div>

      <p role="status" className="text-xs text-muted-foreground">
        Showing {categories.length} of {totalCategories}{" "}
        {totalCategories === 1 ? "category" : "categories"}
      </p>
    </div>
  );
}
