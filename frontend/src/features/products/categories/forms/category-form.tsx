"use client";

import { useEffect, useId, useRef } from "react";

import { useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  FolderPlus,
  Pencil,
  Link2,
  Loader2,
  AlertCircle,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";

import {
  categoryFormSchema,
  CATEGORY_FORM_DEFAULT_VALUES,
} from "../categories.schemas";

import {
  generateCategorySlug,
  getCategoryFormValues,
  hasDuplicateCategory,
} from "../categories.utils";

import type { Category, CategoryFormValues } from "../categories.types";

// ================================
// PROPS
// ================================

interface CategoryFormProps {
  mode: "CREATE" | "EDIT";

  category?: Category;

  categories: Category[];

  isSubmitting: boolean;

  submissionError?: string;

  onSubmit: (values: CategoryFormValues) => Promise<void>;

  onCancel: () => void;

  onDirtyChange?: (dirty: boolean) => void;

  saveDisabled?: boolean;
}

// ================================
// CATEGORY FORM
// ================================

export default function CategoryForm({
  mode,
  category,
  categories,
  isSubmitting,
  submissionError,
  onSubmit,
  onCancel,
  onDirtyChange,
  saveDisabled = false,
}: CategoryFormProps) {
  const isEdit = mode === "EDIT";

  const formId = useId();

  const nameId = `${formId}-name`;

  const descriptionId = `${formId}-description`;

  const nameErrorId = `${formId}-name-error`;

  const descriptionErrorId = `${formId}-description-error`;

  const originalCategory = useRef(category).current;

  const submissionLock = useRef(false);

  const dirtyChangeCallback = useRef(onDirtyChange);

  // ================================
  // FORM INITIALIZATION
  // ================================

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,

    formState: { errors, isDirty, isSubmitting: isFormSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),

    defaultValues:
      isEdit && originalCategory
        ? getCategoryFormValues(originalCategory)
        : CATEGORY_FORM_DEFAULT_VALUES,

    mode: "onChange",
  });

  // ================================
  // LIVE FIELD VALUES
  // ================================

  const name =
    useWatch({
      control,
      name: "name",
    }) ?? "";

  const description =
    useWatch({
      control,
      name: "description",
    }) ?? "";

  const slug = generateCategorySlug(name);

  const isDuplicate =
    Boolean(name.trim()) &&
    hasDuplicateCategory(
      name,
      categories,
      isEdit ? originalCategory?.id : undefined,
    );

  const busy = isSubmitting || isFormSubmitting;

  // ================================
  // DIRTY STATE SYNCHRONIZATION
  // ================================

  useEffect(() => {
    dirtyChangeCallback.current = onDirtyChange;
  }, [onDirtyChange]);

  useEffect(() => {
    dirtyChangeCallback.current?.(isDirty);
  }, [isDirty]);

  // ================================
  // RESET FORM
  // ================================

  function handleReset() {
    if (busy) return;

    reset(
      isEdit && originalCategory
        ? getCategoryFormValues(originalCategory)
        : CATEGORY_FORM_DEFAULT_VALUES,
    );
  }

  // ================================
  // SUBMIT FORM
  // ================================

  async function handleFormSubmit(values: CategoryFormValues) {
    if (
      submissionLock.current ||
      isSubmitting ||
      saveDisabled ||
      (isEdit && !originalCategory)
    ) {
      return;
    }

    const duplicate = hasDuplicateCategory(
      values.name,
      categories,
      isEdit ? originalCategory?.id : undefined,
    );

    if (duplicate) {
      setError(
        "name",
        {
          type: "manual",
          message: "A category with this name or slug already exists.",
        },
        {
          shouldFocus: true,
        },
      );

      return;
    }

    submissionLock.current = true;

    try {
      await onSubmit(values);
    } catch {
      // Mutation errors are displayed by the
      // parent component and mutation hook.
    } finally {
      submissionLock.current = false;
    }
  }

  const nameError =
    errors.name?.message ||
    (isDuplicate
      ? "A category with this name or slug already exists."
      : undefined);

  const SubmitIcon = isEdit ? Pencil : FolderPlus;

  // ================================
  // INVALID EDIT STATE
  // ================================

  if (isEdit && !originalCategory) {
    return (
      <div
        role="alert"
        className="
          rounded-xl border border-destructive/30
          bg-destructive/5 p-4
          text-sm text-destructive
        "
      >
        Unable to load the selected category.
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="mt-3 w-full"
        >
          Go back
        </Button>
      </div>
    );
  }

  // ================================
  // FORM INTERFACE
  // ================================

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
      className="w-full min-w-0 space-y-5"
    >
      {/* SUBMISSION ERROR */}

      {submissionError && (
        <div
          role="alert"
          className="
            flex items-start gap-3
            rounded-xl border border-destructive/30
            bg-destructive/5 p-3
          "
        >
          <AlertCircle
            className="
              mt-0.5 size-4 shrink-0
              text-destructive
            "
          />

          <div className="min-w-0 space-y-1">
            <p className="text-sm font-medium text-destructive">
              Unable to save category
            </p>

            <p className="break-words text-xs text-muted-foreground">
              {submissionError}
            </p>
          </div>
        </div>
      )}

      {/* CATEGORY NAME */}

      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor={nameId}>
            Category name
            <span className="text-destructive">*</span>
          </Label>

          <span className="text-xs tabular-nums text-muted-foreground">
            {name.length}/100
          </span>
        </div>

        <Input
          id={nameId}
          placeholder="e.g. Sportswear"
          maxLength={100}
          disabled={busy}
          aria-required="true"
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? nameErrorId : undefined}
          {...register("name")}
        />

        {nameError && (
          <p id={nameErrorId} className="text-xs text-destructive">
            {nameError}
          </p>
        )}
      </div>

      {/* SLUG PREVIEW */}

      <div
        className="
          min-w-0 space-y-2
          rounded-xl border bg-muted/40 p-3
        "
      >
        <p className="text-xs font-medium text-muted-foreground">
          Automatically generated slug
        </p>

        <div className="flex min-w-0 items-center gap-2">
          <Link2
            className="
              size-4 shrink-0
              text-primary
            "
          />

          <p className="break-all font-mono text-sm">
            {slug || "category-slug"}
          </p>
        </div>

        {isEdit &&
          originalCategory &&
          slug &&
          slug !== originalCategory.slug && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              The category slug will also be updated.
            </p>
          )}
      </div>

      {/* CATEGORY DESCRIPTION */}

      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor={descriptionId}>
            Description
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </Label>

          <span className="text-xs tabular-nums text-muted-foreground">
            {description.length}/500
          </span>
        </div>

        <textarea
          id={descriptionId}
          rows={4}
          maxLength={500}
          disabled={busy}
          placeholder="Describe the products in this category..."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? descriptionErrorId : undefined}
          className="
            min-h-[110px] w-full min-w-0
            resize-y rounded-md border
            border-input bg-transparent
            px-3 py-2 text-base
            shadow-xs outline-none
            transition-colors
            placeholder:text-muted-foreground
            focus-visible:border-ring
            focus-visible:ring-[3px]
            focus-visible:ring-ring/50
            disabled:cursor-not-allowed
            disabled:opacity-50
            aria-invalid:border-destructive
            md:text-sm
          "
          {...register("description")}
        />

        {errors.description && (
          <p id={descriptionErrorId} className="text-xs text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* EDIT INFORMATION */}

      {isEdit && originalCategory && (
        <div
          className="
            flex items-start gap-2
            rounded-xl border bg-muted/30
            p-3 text-xs leading-relaxed
            text-muted-foreground
          "
        >
          <Info className="mt-0.5 size-4 shrink-0" />

          <p>
            This category contains{" "}
            <strong className="text-foreground">
              {originalCategory._count.products}
            </strong>{" "}
            assigned products. Renaming the category will not remove or reassign
            these products.
          </p>
        </div>
      )}

      {/* FORM ACTIONS */}

      <div
        className="
          flex min-w-0 flex-col gap-2
          border-t pt-4
          sm:flex-row sm:items-center
          sm:justify-between
        "
      >
        <Button
          type="button"
          variant="ghost"
          disabled={busy || !isDirty}
          onClick={handleReset}
          className="w-full sm:w-auto"
        >
          Reset
        </Button>

        <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onCancel}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={
              busy ||
              saveDisabled ||
              isDuplicate ||
              !name.trim() ||
              (isEdit && !isDirty)
            }
            className="w-full sm:w-auto"
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <SubmitIcon className="size-4" />
            )}

            {busy ? "Saving..." : isEdit ? "Save changes" : "Create category"}
          </Button>
        </div>
      </div>
    </form>
  );
}
